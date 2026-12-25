import { NextResponse } from "next/server";
import { getCategoryById } from "@/lib/services/category.service";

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