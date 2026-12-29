
import { Suspense } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sizeLabel } from "@/lib/data";
import { fmtDate, money } from "@/lib/format";
import PrintButton from "./PrintButton";

export const metadata = { title: "Receipt" };

async function Receipt({ params }) {
  const { id } = await params;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login?callbackURL=/orders");
  }

  // Hanya pemilik pesanan yang bisa membuka struknya.
  const order = await prisma.order.findFirst({
    where: {
      id,
      userId: session.user.id,
    },
    include: {
      items: true,
    },
  });

  if (!order) notFound();

  const rows = [
    ["Studio Courier Delivery", order.deliveryFee],
    ["Tax", order.tax],
    ["Total", order.total],
  ];

  return (
    <>
      <h1>florist.co</h1>

      <p className="mono mt-3">
        Receipt #{order.orderNumber}
      </p>

      <p className="muted">
        {fmtDate(order.createdAt)} · {order.status}
      </p>

      <p className="mt-5">
        <b>{order.recipient}</b>
        <br />
        {order.address}
      </p>

      <table className="mt-7 w-full text-left text-sm">
        <thead>
          <tr className="border-b border-line">
            <th className="py-2">Item</th>
            <th>Qty</th>
            <th className="text-right">Amount</th>
          </tr>
        </thead>

        <tbody>
          {order.items.map((item) => (
            <tr
              key={item.id}
              className="border-b border-line"
            >
              <td className="py-2">
                {item.name} ({sizeLabel(item.size)}
                {item.vase ? " + Vase" : ""})
              </td>

              <td>{item.quantity}</td>

              <td className="text-right">
                {money(
                  Number(item.unitPrice) * item.quantity
                )}
              </td>
            </tr>
          ))}

          {rows.map(([label, value]) => (
            <tr key={label}>
              <td className="py-2" colSpan={2}>
                {label}
              </td>

              <td className="text-right">
                {money(value)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <PrintButton />
    </>
  );
}

export default function ReceiptPage({ params }) {
  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-12">
      <Suspense
        fallback={
          <p className="muted">Loading receipt...</p>
        }
      >
        <Receipt params={params} />
      </Suspense>
    </main>
  );
}
