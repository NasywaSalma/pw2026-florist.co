import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import {
  getCategoryById,
  updateCategory,
  deleteCategory,
} from "@/lib/services/category.service";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// GET: Public - mengambil detail kategori
export async function GET(
  _request: Request,
  { params }: RouteContext
) {
  try {
    const { id } = await params;
    const category = await getCategoryById(id);

    if (!category) {
      return NextResponse.json(
        { success: false, message: "Category not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: category });
  } catch (error) {
    console.error("GET category detail error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch category" },
      { status: 500 }
    );
  }
}

// PUT: Admin only - memperbarui kategori
export async function PUT(
  request: Request,
  { params }: RouteContext
) {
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
      typeof data?.name !== "string" ||
      !data.name.trim()
    ) {
      return NextResponse.json(
        { success: false, message: "Category name is required" },
        { status: 400 }
      );
    }

    const category = await updateCategory(id, {
      name: data.name.trim(),
      desc: typeof data.desc === "string" ? data.desc.trim() : "",
    });

    return NextResponse.json({ success: true, data: category });
  } catch (error) {
    console.error("PUT category error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update category" },
      { status: 500 }
    );
  }
}

// DELETE: Admin only - menghapus kategori
export async function DELETE(
  _request: Request,
  { params }: RouteContext
) {
  try {
    const access = await requireAdmin();

    if (!access.authorized) {
      return NextResponse.json(
        { success: false, message: access.message },
        { status: access.status }
      );
    }

    const { id } = await params;
    await deleteCategory(id);

    return NextResponse.json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error("DELETE category error:", error);

    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error
          ? error.message
          : "Failed to delete category",
      },
      { status: 400 }
    );
  }
}