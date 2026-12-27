import Link from "next/link";
import { Suspense } from "react";
import Icon from "./Icon";
import { HeaderNav, CartButton, NavList } from "./HeaderNav";

export default function SiteHeader() {
  return (
    <header className="site-header">
    <div className="wrap bar">
    <Link className="brand" href="/">
    <Icon name="logo" />
    florist.co
    </Link>

    {/* usePathname needs a Suspense boundary under Cache Components */}
    <Suspense fallback={<NavList active="" />}>
    <HeaderNav />
    </Suspense>
    <Suspense
    fallback={
      <Link className="cart-btn" href="/cart">
      <Icon name="bag" />
      Cart <span className="cart-count">·</span>
      </Link>
    }
    >
    <CartButton />
    </Suspense>
    </div>
    </header>
  );
}
