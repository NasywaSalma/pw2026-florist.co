
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";

// GET: Mengambil seluruh daftar pesanan untuk admin
export async function GET() {
  try {
    const guard = await requireAdmin();

    if (!guard.authorized) {
      return NextResponse.json(
        { message: guard.message },
        { status: guard.status }
      );
    }

    const orders = await prisma.order.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
        },
      },
    });

    const formattedOrders = orders.map((order) => ({
      ...order,
      deliveryFee: Number(order.deliveryFee),
      tax: Number(order.tax),
      total: Number(order.total),
      items: order.items.map((item) => ({
        ...item,
        unitPrice: Number(item.unitPrice),
      })),
    }));

    return NextResponse.json({
      success: true,
      data: formattedOrders,
      totalOrders: formattedOrders.length,
    });
  } catch (error) {
    console.error("GET ADMIN ORDERS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve orders.",
      },
      { status: 500 }
    );
  }
}
