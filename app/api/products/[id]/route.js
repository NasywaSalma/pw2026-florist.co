import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { isValidProduct } from "@/lib/validation";
import { getCategoryById } from "@/lib/services/category.service";
import {
  getProductById,
  updateProduct,
  deleteProduct,
} from "@/lib/services/product.service";

// GET: Public - mengambil detail produk
export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    const product = await getProductById(id);

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("GET product detail error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch product" },
      { status: 500 }
    );
  }
}

// PUT: Admin only - memperbarui produk
export async function PUT(request, { params }) {
  try {
    const access = await requireAdmin();

    if (!access.authorized) {
      return NextResponse.json(
        { success: false, message: access.message },
        { status: access.status }
      );
    }

    const { id } = await params;
    const data = await request.json().catch(() => null);

    if (
      !isValidProduct(data) ||
      !(await getCategoryById(data.category))
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid product data" },
        { status: 400 }
      );
    }

    const product = await updateProduct(id, data);

    return NextResponse.json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("PUT product error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update product" },
      { status: 500 }
    );
  }
}

// DELETE: Admin only - menghapus produk
export async function DELETE(_request, { params }) {
  try {
    const access = await requireAdmin();

    if (!access.authorized) {
      return NextResponse.json(
        { success: false, message: access.message },
        { status: access.status }
      );
    }

    const { id } = await params;
    await deleteProduct(id);

    return NextResponse.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("DELETE product error:", error);

    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error
          ? error.message
          : "Failed to delete product",
      },
      { status: 400 }
    );
  }
}