import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { isValidProduct } from "@/lib/validation";
import { getCategoryById } from "@/lib/services/category.service";
import {
  getProducts,
  createProduct,
} from "@/lib/services/product.service";

// GET: Public - mengambil seluruh produk
export async function GET() {
  try {
    const products = await getProducts();

    return NextResponse.json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.error("GET products error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

// POST: Admin only - menambahkan produk
export async function POST(request) {
  try {
    const access = await requireAdmin();

    if (!access.authorized) {
      return NextResponse.json(
        { success: false, message: access.message },
        { status: access.status }
      );
    }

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

    const product = await createProduct(data);

    return NextResponse.json(
      { success: true, data: product },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST product error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to create product" },
      { status: 500 }
    );
  }
}