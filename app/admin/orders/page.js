import { Suspense } from "react";
import OrdersAdmin from "./OrdersAdmin";

export const metadata = { title: "Orders" };

export default function AdminOrdersPage() {
  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Order Management</h1>
          <p>
            Track studio deliveries and open any order to update fulfillment
            status.
          </p>
        </div>
      </div>
      <Suspense fallback={<div className="card h-72 animate-pulse" />}>
        <OrdersAdmin />
      </Suspense>
    </>
  );
}