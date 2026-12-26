import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { fmtDate } from "@/lib/format";
export const metadata = { title: "Messages" };
export const instant = false; // selalu dibuka per permintaan, bukan saat build
export default async function AdminMessagesPage() {
  // Layout saja tidak cukup: halaman ini membaca data pribadi langsung.
  if (!(await requireAdmin()).authorized) redirect("/login");
  // shortcut: hanya 100 pesan terbaru, tambah pagination jika lebih
  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Messages</h1>
          <p>Notes sent from the Contact Us page.</p>
        </div>
      </div>
      <div className="stack">
        {messages.length === 0 && <div className="empty">No messages yet.</div>}
        {messages.map((m) => (
          <article key={m.id} className="card card-pad">
            <h2 className="card-title">{m.subject}</h2>
            <p className="whitespace-pre-wrap break-words">{m.message}</p>
            <p className="muted mt-3 text-xs">
              {m.name} · <a href={`mailto:${m.email}`}>{m.email}</a> ·{" "}
              {fmtDate(m.createdAt)}
            </p>
          </article>
        ))}
      </div>
    </>
  );
}
