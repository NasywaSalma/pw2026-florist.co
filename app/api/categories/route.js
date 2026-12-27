import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import {
  getCategories,
  createCategory,
} from "@/lib/services/category.service";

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

// POST: Admin only - menambahkan kategori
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

    if (typeof data?.name !== "string" || !data.name.trim()) {
      return NextResponse.json(
        { success: false, message: "Category name is required" },
        { status: 400 }
      );
    }

    const category = await createCategory({
      name: data.name.trim(),
      desc: typeof data.desc === "string" ? data.desc.trim() : "",
    });

    return NextResponse.json(
      { success: true, data: category },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST category error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to create category" },
      { status: 500 }
    );
  }
}