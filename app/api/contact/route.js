import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isValidMessage } from "@/lib/validation";
// POST: Public - menyimpan pesan dari halaman Contact Us
export async function POST(request) {
  try {
    const data = await request.json().catch(() => null);
    if (!isValidMessage(data)) {
      return NextResponse.json(
        { success: false, message: "Invalid message." },
        { status: 400 },
      );
    }
    const session = await auth.api.getSession({ headers: await headers() });
    await prisma.contactMessage.create({
      data: {
        userId: session?.user?.id ?? null,
        name: data.name.trim(),
        email: data.email.trim(),
        subject: data.topic.trim(),
        message: data.message.trim(),
      },
    });
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Create contact message error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to send your message." },
      { status: 500 },
    );
  }
}
