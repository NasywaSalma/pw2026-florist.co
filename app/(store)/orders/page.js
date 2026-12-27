import { Suspense } from "react";
import MyOrders from "./MyOrders";

export const metadata = { title: "My Orders" };

export default function OrdersPage() {
  return (
    <div className="wrap">
      <Suspense
        fallback={
          <>
            <div className="page-head">
              <h1 className="mt-6">My Orders</h1>
            </div>
            <div className="card order-card h-44 animate-pulse" />
          </>
        }
      >
        <MyOrders />
      </Suspense>
    </div>
  );
}