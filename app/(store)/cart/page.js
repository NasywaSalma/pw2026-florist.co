import Link from "next/link";
import { Suspense } from "react";
import Icon from "@/components/Icon";
import Checkout from "./Checkout";
export const metadata = { title: "Cart & Checkout" };
export default function CartPage() {
return (
<div className="wrap pt-10">
<Link className="back-link" href="/shop">
<Icon name="arrowLeft" />
Continue Shopping
</Link>
<h1 className="mb-7 text-[40px]">Cart &amp; Delivery Checkout</h1>
<Suspense fallback={<div className="checkout"><div className="card card-pad h-64
animate-pulse" /><div className="card card-pad h-64 animate-pulse" /></div>}>
<Checkout />
</Suspense>
</div>

);
}