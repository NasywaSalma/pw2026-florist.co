
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const DELIVERY_FEE = 12;
const TAX_RATE = 0.085;
const VASE_PRICE = 18;

const SIZE_DELTAS = {
  petite: -16,
  classic: 0,
  grand: 26,
};

// GET: Mengambil riwayat pesanan pengguna
export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json(
        { success: false, message: "Please sign in first." },
        { status: 401 }
      );
    }

    const orders = await prisma.order.findMany({
      where: {
        userId: session.user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: orders.map((order) => ({
        ...order,
        total: Number(order.total),
        deliveryFee: Number(order.deliveryFee),
        tax: Number(order.tax),
        items: order.items.map((item) => ({
          ...item,
          unitPrice: Number(item.unitPrice),
          product: item.product
            ? {
                id: item.product.id,
                image: item.product.image,
              }
            : null,
        })),
      })),
    });
  } catch (error) {
    console.error("Get orders error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to retrieve orders." },
      { status: 500 }
    );
  }
}

// POST: Membuat pesanan baru
export async function POST(request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json(
        {
          success: false,
          message: "Please sign in before checkout.",
        },
        { status: 401 }
      );
    }

    const body = await request.json();

    const {
      recipient,
      email,
      street,
      zip,
      province,
      regency,
      district,
      village,
      deliveryDate,
      items,
    } = body;

    // Validasi informasi checkout
    if (
      typeof recipient !== "string" ||
      !recipient.trim() ||
      typeof email !== "string" ||
      !/^\S+@\S+\.\S+$/.test(email.trim()) ||
      typeof street !== "string" ||
      !street.trim() ||
      typeof zip !== "string" ||
      !/^\d{5}$/.test(zip) ||
      typeof province !== "string" ||
      !province.trim() ||
      typeof regency !== "string" ||
      !regency.trim() ||
      typeof district !== "string" ||
      !district.trim() ||
      typeof village !== "string" ||
      !village.trim() ||
      !deliveryDate ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid checkout information.",
        },
        { status: 400 }
      );
    }

    // Menggabungkan alamat lengkap Indonesia
    const fullAddress = [
      street.trim(),
      village.trim(),
      district.trim(),
      regency.trim(),
      province.trim(),
      zip.trim(),
    ].join(", ");

    // Validasi tanggal pengiriman
    const date = new Date(`${deliveryDate}T12:00:00.000Z`);

    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== deliveryDate ||
      deliveryDate < new Date().toISOString().slice(0, 10)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid delivery date.",
        },
        { status: 400 }
      );
    }

    // Validasi item keranjang
    for (const item of items) {
      if (
        typeof item.productId !== "string" ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        !Object.hasOwn(SIZE_DELTAS, item.size) ||
        typeof item.vase !== "boolean"
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid cart item.",
          },
          { status: 400 }
        );
      }
    }

    const order = await prisma.$transaction(async (tx) => {
      const orderItems = [];
      let subtotal = 0;

      for (const item of items) {
        const product = await tx.product.findUnique({
          where: {
            id: item.productId,
          },
        });

        if (!product) {
          throw new Error(`PRODUCT_NOT_FOUND:${item.productId}`);
        }

        const unitPrice =
          Math.max(
            10,
            Number(product.price) + SIZE_DELTAS[item.size]
          ) + (item.vase ? VASE_PRICE : 0);

        subtotal += unitPrice * item.quantity;

        const stockUpdate = await tx.product.updateMany({
          where: {
            id: product.id,
            stock: {
              gte: item.quantity,
            },
          },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });

        if (stockUpdate.count !== 1) {
          throw new Error(`INSUFFICIENT_STOCK:${product.name}`);
        }

        orderItems.push({
          productId: product.id,
          name: product.name,
          size: item.size,
          vase: item.vase,
          quantity: item.quantity,
          unitPrice,
          note:
            typeof item.note === "string"
              ? item.note.slice(0, 160)
              : null,
        });
      }

      const deliveryFee = DELIVERY_FEE;
      const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
      const total = Math.round(
        (subtotal + deliveryFee + tax) * 100
      ) / 100;

      return tx.order.create({
        data: {
          orderNumber: `FL-${Date.now()}-${crypto.randomUUID().slice(0, 6)}`,
          userId: session.user.id,
          customerName: session.user.name,
          recipient: recipient.trim(),
          email: email.trim(),
          address: fullAddress,
          deliveryDate: date,
          status: "Preparing",
          note:
            items
              .map((item) =>
                typeof item.note === "string"
                  ? item.note.trim()
                  : ""
              )
              .filter(Boolean)
              .join(" · ") || null,
          deliveryFee,
          tax,
          total,
          items: {
            create: orderItems,
          },
        },
        select: {
          id: true,
          orderNumber: true,
          total: true,
          status: true,
        },
      });
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          ...order,
          total: Number(order.total),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create order error:", error);

    if (error.message?.startsWith("PRODUCT_NOT_FOUND:")) {
      return NextResponse.json(
        {
          success: false,
          message: "A product in your cart no longer exists.",
        },
        { status: 404 }
      );
    }

    if (error.message?.startsWith("INSUFFICIENT_STOCK:")) {
      return NextResponse.json(
        {
          success: false,
          message: "Insufficient stock. Please update your cart.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to place your order.",
      },
      { status: 500 }
    );
  }
}
