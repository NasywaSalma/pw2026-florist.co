
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";

// GET: Mengambil seluruh data user
export async function GET() {
  try {
    const guard = await requireAdmin();

    if (!guard.authorized) {
      return NextResponse.json(
        { message: guard.message },
        { status: guard.status }
      );
    }

    const result = await auth.api.listUsers({
      query: {
        limit: 100,
        sortBy: "createdAt",
        sortDirection: "desc",
      },
      headers: await headers(),
    });

    const users = result.users.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role || "user",
      status: user.banned ? "Inactive" : "Active",
      joined: user.createdAt,
    }));

    return NextResponse.json({
      users,
      totalUsers: users.length,
      totalAdmins: users.filter(
        (user) => user.role === "admin"
      ).length,
      totalCustomers: users.filter(
        (user) => user.role !== "admin"
      ).length,
    });
  } catch (error) {
    console.error("GET ADMIN USERS ERROR:", error);

    return NextResponse.json(
      { message: "Failed to retrieve users." },
      { status: 500 }
    );
  }
}

// PATCH: Mengubah role atau status user
export async function PATCH(request) {
  try {
    const guard = await requireAdmin();

    if (!guard.authorized) {
      return NextResponse.json(
        { message: guard.message },
        { status: guard.status }
      );
    }

    const { userId, action, value } = await request.json();

    if (!userId || !action) {
      return NextResponse.json(
        { message: "User ID and action are required." },
        { status: 400 }
      );
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!targetUser) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    const requestHeaders = await headers();

    // Mengubah role
    if (action === "role") {
      if (!["admin", "user"].includes(value)) {
        return NextResponse.json(
          { message: "Invalid role." },
          { status: 400 }
        );
      }

      if (userId === guard.user.id && value !== "admin") {
        return NextResponse.json(
          { message: "You cannot remove your own admin role." },
          { status: 400 }
        );
      }

      if (targetUser.role === "admin" && value !== "admin") {
        const adminCount = await prisma.user.count({
          where: { role: "admin" },
        });

        if (adminCount <= 1) {
          return NextResponse.json(
            { message: "At least one administrator must remain." },
            { status: 400 }
          );
        }
      }

      await auth.api.setRole({
        body: {
          userId,
          role: value,
        },
        headers: requestHeaders,
      });

    // Menonaktifkan atau mengaktifkan akun
    } else if (action === "status") {
      if (userId === guard.user.id) {
        return NextResponse.json(
          { message: "You cannot deactivate your own account." },
          { status: 400 }
        );
      }

      if (value === "Inactive") {
        if (targetUser.role === "admin") {
          const adminCount = await prisma.user.count({
            where: { role: "admin" },
          });

          if (adminCount <= 1) {
            return NextResponse.json(
              { message: "At least one administrator must remain." },
              { status: 400 }
            );
          }
        }

        await auth.api.banUser({
          body: {
            userId,
            banReason: "Account deactivated by administrator.",
          },
          headers: requestHeaders,
        });

      } else if (value === "Active") {
        await auth.api.unbanUser({
          body: { userId },
          headers: requestHeaders,
        });

      } else {
        return NextResponse.json(
          { message: "Invalid account status." },
          { status: 400 }
        );
      }

    } else {
      return NextResponse.json(
        { message: "Invalid action." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "User updated successfully.",
    });

  } catch (error) {
    console.error("UPDATE ADMIN USER ERROR:", error);

    return NextResponse.json(
      { message: error.message || "Failed to update user." },
      { status: 500 }
    );
  }
}
