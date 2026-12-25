import { NextResponse } from "next/server";
import { getProducts } from "@/lib/services/product.service";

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