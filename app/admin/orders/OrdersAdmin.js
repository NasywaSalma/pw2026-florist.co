
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import StatusBadge from "@/components/StatusBadge";
import { money, fmtDate } from "@/lib/format";

const TABS = ["all", "Preparing", "Out for Delivery", "Delivered"];

export default function OrdersAdmin() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchOrders() {
      try {
        const response = await fetch("/api/admin/orders", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load orders.");
        }

        setOrders(result.data);
      } catch (err) {
        setError(err.message || "Unable to load orders.");
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  const activeDeliveries = orders.filter(
    (o) =>
      o.status === "Preparing" ||
      o.status === "Out for Delivery"
  ).length;

  const completedOrders = orders.filter(
    (o) => o.status === "Delivered"
  ).length;

  const revenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((total, o) => total + Number(o.total), 0);

  const stats = [
    ["Active Deliveries", activeDeliveries],
    ["Completed Orders", completedOrders],
    ["Studio Revenue", money(revenue)],
  ];

  const sortedOrders = [...orders].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  const list =
    filter === "all"
      ? sortedOrders
      : sortedOrders.filter((o) => o.status === filter);

  return (
    <>
      <div className="grid-3 mb-7">
        {stats.map(([label, value]) => (
          <div key={label} className="card stat">
            <small>{label}</small>
            <b>{value}</b>
          </div>
        ))}
      </div>

      <div className="card table-card">
        <div className="tools">
          <div className="pills">
            {TABS.map((t) => (
              <button
                key={t}
                className={`pill ${t === filter ? "active" : ""}`}
                onClick={() => setFilter(t)}
              >
                {t === "all" ? "All Orders" : t}
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Recipient</th>
                <th>Date</th>
                <th>Status</th>
                <th>Total</th>
                <th className="right">Details</th>
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr>
                  <td colSpan={6} className="muted py-8 text-center">
                    Loading orders...
                  </td>
                </tr>
              )}

              {!loading && error && (
                <tr>
                  <td colSpan={6} className="muted py-8 text-center">
                    {error}
                  </td>
                </tr>
              )}

              {!loading && !error && list.length === 0 && (
                <tr>
                  <td colSpan={6} className="muted py-8 text-center">
                    No orders with this status.
                  </td>
                </tr>
              )}

              {!loading &&
                !error &&
                list.map((o) => (
                  <tr key={o.id}>
                    <td className="mono font-semibold">
                      #{o.orderNumber}
                    </td>

                    <td>{o.recipient}</td>

                    <td className="text-xs">
                      {fmtDate(o.createdAt)}
                    </td>

                    <td>
                      <StatusBadge status={o.status} />
                    </td>

                    <td className="mono">
                      {money(Number(o.total))}
                    </td>

                    <td className="right">
                      <Link
                        className="link-arrow"
                        href={`/admin/orders/${o.id}`}
                      >
                        View Details <Icon name="arrowRight" />
                      </Link>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
