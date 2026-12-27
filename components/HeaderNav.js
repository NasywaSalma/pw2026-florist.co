"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import Icon from "./Icon";
import { useDB, cartCount } from "@/lib/store";

const LINKS = [
  ["/", "Home"],
  ["/shop", "Shop"],
  ["/about", "About Us"],
  ["/orders", "My Orders"],
  ["/contact", "Contact Us"],
];

function isActive(href, pathname) {
  if (href === "/") return pathname === "/";

  if (href === "/shop") {
    return (
      pathname.startsWith("/shop") ||
      pathname.startsWith("/product")
    );
  }

  return pathname.startsWith(href);
}

export function NavList({ active, open = false, onNavigate }) {
  return (
    <nav className={`nav ${open ? "open" : ""}`}>
    {LINKS.map(([href, label]) => (
      <Link
      key={href}
      href={href}
      className={isActive(href, active) && active ? "active" : ""}
      onClick={onNavigate}
      >
      {label}
      </Link>
    ))}
    </nav>
  );
}

export function HeaderNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const { data: session, isPending } = authClient.useSession();

  const handleLogout = async () => {
    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            router.push("/");
            router.refresh();
          },
        },
      });
    } finally {
      setOpen(false);
    }
  };

  return (
    <>
    <NavList
    active={pathname}
    open={open}
    onNavigate={() => setOpen(false)}
    />

    <div className="header-account">
    {isPending ? null : session?.user ? (
      <>
      {session.user.role === "admin" && (
        <Link
        href="/admin"
        className="header-admin-link"
        >
        Studio Dashboard
        </Link>
      )}

      <span className="header-user-name">
      {session.user.name}
      </span>

      <button
      type="button"
      className="header-logout"
      onClick={handleLogout}
      >
      Sign Out
      </button>
      </>
    ) : (
      <>
      <Link href="/login" className="header-login">

      Sign In
      </Link>

      <Link href="/register" className="header-register">
      Join Us
      </Link>
      </>
    )}
    </div>

    <button
    className="menu-toggle order-last"
    aria-label="Menu"
    aria-expanded={open}
    onClick={() => setOpen(!open)}
    >
    <Icon name="menu" />
    </button>
    </>
  );
}

export function CartButton() {
  const db = useDB();
  const pathname = usePathname();

  return (
    <Link
    className={`cart-btn ${pathname === "/cart" ? "active" : ""}`}
    href="/cart"
    >
    <Icon name="bag" />
    Cart <span className="cart-count">{cartCount(db)}</span>
    </Link>
  );
}
