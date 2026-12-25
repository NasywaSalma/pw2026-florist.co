import { NextResponse } from "next/server";
import { getCategories } from "@/lib/services/category.service";

// GET: Public - mengambil semua kategori
export async function GET() {
  try {
    const categories = await getCategories();

    return NextResponse.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error("GET categories error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}