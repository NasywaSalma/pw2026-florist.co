
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";

const STATUSES = [
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

export async function GET(request, { params }) {
  try {
    const access = await requireAdmin();

    if (!access.authorized) {
      return NextResponse.json(
        { success: false, message: access.message },
        { status: access.status }
      );
    }

    const { id } = await params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            product: {
              select: {
                id: true,
                image: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        ...order,
        total: Number(order.total),
        deliveryFee: Number(order.deliveryFee),
        tax: Number(order.tax),
        items: order.items.map((item) => ({
          ...item,
          unitPrice: Number(item.unitPrice),
          product: item.product,
        })),
      },
    });
  } catch (error) {
    console.error("Admin order detail error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to retrieve order." },
      { status: 500 }
    );
  }
}


export async function PATCH(request, { params }) {
  try {
    const access = await requireAdmin();

    if (!access.authorized) {
      return NextResponse.json(
        { success: false, message: access.message },
        { status: access.status }
      );
    }

    const { id } = await params;
    const body = await request.json();

    if (!STATUSES.includes(body.status)) {
      return NextResponse.json(
        { success: false, message: "Invalid order status." },
        { status: 400 }
      );
    }

    const existingOrder = await prisma.order.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existingOrder) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const changed = await tx.order.updateMany({
        where: { id, status: { not: "Cancelled" } },
        data: { status: body.status },
      });

      if (changed.count === 0) return null;

      const order = await tx.order.findUnique({
        where: { id },
        select: { id: true, orderNumber: true, status: true, items: true },
      });

      if (body.status === "Cancelled") {
        for (const item of order.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }
      }

      return {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
      };
    });

    if (!updatedOrder) {
      return NextResponse.json(
        { success: false, message: "Cancelled orders cannot be changed." },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedOrder,
    });
  } catch (error) {
    console.error("Update order status error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update order status." },
      { status: 500 }
    );
  }
}

