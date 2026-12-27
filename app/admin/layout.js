
import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
export const instant = false;
import Icon from "@/components/Icon";
import {
  AdminNav,
  AdminNavStatic,
} from "@/components/admin/AdminNav";
import { Suspense } from "react";

export const metadata = {
  title: {
    default: "Studio Admin",
    template: "%s — florist.co Studio Admin",
  },
};

const LINKS = [
  ["/admin/products", "Products"],
  ["/admin/categories", "Categories"],
  ["/admin/orders", "Orders"],
];

export default async function AdminLayout({ children }) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "admin") {
    redirect("/");
  }

  return (
    <>
      <header className="admin-header">
        <div className="bar">
          <div className="left">
            <Link className="brand" href="/admin/products">
              <Icon name="logo" />
              florist.co
            </Link>
            <span className="badge badge-green">
              Studio Admin
            </span>
          </div>

          <Link className="btn btn-outline btn-sm" href="/">
            <Icon name="external" />
            View Storefront
          </Link>
        </div>
      </header>

      <div className="admin-shell flex-1">
        <aside className="sidebar">
          <Suspense fallback={<AdminNavStatic />}>
            <AdminNav />
          </Suspense>

          <div className="who">
            <small>Signed in as</small>
            {session.user.name}
          </div>
        </aside>

        <main className="admin-main">{children}</main>
      </div>

      <footer className="admin-footer">
        <span>florist.co Studio Admin</span>
        <nav>
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
      </footer>
    </>
  );
}
