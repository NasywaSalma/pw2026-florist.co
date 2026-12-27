
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";

const LINKS = [
  ["/admin/products", "Products", "box"],
  ["/admin/categories", "Categories", "shapes"],
  ["/admin/orders", "Orders", "receipt"],
  ["/admin/messages", "Messages", "mail"],
  ["/admin/users", "Users", "users"],
];

function NavLinks({ pathname }) {
  return (
    <nav>
      {LINKS.map(([href, label, icon]) => (
        <Link
          key={href}
          href={href}
          className={pathname?.startsWith(href) ? "active" : ""}
        >
          <Icon name={icon} />
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function AdminNav() {
  return <NavLinks pathname={usePathname()} />;
}

export function AdminNavStatic() {
  return <NavLinks pathname="" />;
}
