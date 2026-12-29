import Link from "next/link";
import { Suspense } from "react";
import Icon from "@/components/Icon";
import OrderDetail from "./OrderDetail";

export const metadata = { title: "Order Details" };

export default function AdminOrderDetailPage({ params }) {
  return (
    <>
      <Link className="back-link" href="/admin/orders">
        <Icon name="arrowLeft" />
        Back to Orders
      </Link>
      <Suspense fallback={<div className="card h-72 animate-pulse" />}>
        <OrderDetail params={params} />
      </Suspense>
    </>
  );
}