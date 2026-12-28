
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";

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
