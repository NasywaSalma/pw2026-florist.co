"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import Photo from "@/components/Photo";
import StatusBadge from "@/components/StatusBadge";
import { addToCart } from "@/lib/store";
import { money, fmtDate } from "@/lib/format";
import { toast } from "@/lib/toast";

function isInProgress(order) {
  return [
    "Preparing",
    "Processing",
    "Out for Delivery",
    "In Progress",
  ].includes(order.status);
}

function describe(order) {
  if (isInProgress(order)) {
    return `Delivering to ${order.address} — Scheduled ${fmtDate(order.deliveryDate)}.`;
  }

  if (order.status === "Cancelled") {
    return `Cancelled — ${order.recipient}, ${order.address}.`;
  }

  return `Delivered to ${order.recipient} — ${order.address}.`;
}

export default function MyOrders() {
  const router = useRouter();

  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchOrders() {
      try {
        const response = await fetch("/api/orders", {
          cache: "no-store",
        });

        const result = await response.json();

        if (response.status === 401) {
          router.push("/login?callbackURL=/orders");
          return;
        }

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load orders."
          );
        }

        if (active) {
          setOrders(result.data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || "Unable to load orders."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchOrders();

    return () => {
      active = false;
    };
  }, [router]);

  const inProgress = orders.filter(isInProgress);

  const delivered = orders.filter(
    (order) => order.status === "Delivered"
  );

  const list =
    filter === "progress"
      ? inProgress
      : filter === "delivered"
        ? delivered
        : orders;

  const tabs = [
    ["all", `All Orders (${orders.length})`],
    ["progress", `In Progress (${inProgress.length})`],
    ["delivered", `Delivered (${delivered.length})`],
  ];

  // Commit 11: Reorder Bouquet
  const reorder = (order) => {
    order.items.forEach((item) => {
      addToCart({
        pid: item.productId,
        size: item.size,
        vase: item.vase,
        qty: item.quantity,
        note: item.note || "",
      });
    });

    toast("Bouquet added to your cart");
    router.push("/cart");
  };

  return (
    <>
      <div className="page-head head-row">
        <div>
          <span className="eyebrow">Member Account</span>
          <h1 className="mt-1.5">My Orders</h1>
        </div>

        <div className="pills">
          {tabs.map(([key, label]) => (
            <button
              key={key}
              className={`pill ${
                key === filter ? "active" : ""
              }`}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="pb-7">
        {loading && (
          <div className="empty">
            Loading your orders...
          </div>
        )}

        {!loading && error && (
          <div className="empty">
            {error}

            <button
              className="btn btn-outline btn-sm"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && list.length === 0 && (
          <div className="empty">
            No orders here yet.{" "}

            <Link className="link-arrow" href="/shop">
              Shop arrangements <Icon name="arrowRight" />
            </Link>
          </div>
        )}

        {!loading &&
          !error &&
          list.map((order) => {
            const first = order.items[0];

            const more =
              order.items.length > 1
                ? ` + ${order.items.length - 1} more`
                : "";

            return (
              <article
                key={order.id}
                className="card order-card"
              >
                <div className="top">
                  <div className="id">
                    #{order.orderNumber}
                    <StatusBadge status={order.status} />
                  </div>

                  <div className="meta">
                    <span>
                      Placed {fmtDate(order.createdAt)}
                    </span>
                    <b>{money(order.total)}</b>
                  </div>
                </div>

                {first && (
                  <div className="item">
                    <Photo
                      src={
                        first.product?.image ||
                        "/img/hero.jpg"
                      }
                      alt={first.name}
                      width={54}
                      height={54}
                    />

                    <div>
                      <b>
                        {first.name} ({first.size})
                        {first.vase ? " + Vase" : ""}
                        {more}
                      </b>

                      <p>{describe(order)}</p>
                    </div>
                  </div>
                )}

                <div className="actions">
                  {first && (
                    <Link
                      className="btn btn-outline btn-sm"
                      href={`/product/${first.productId}`}
                    >
                      View Bouquet
                    </Link>
                  )}

                  {/* Commit 13: Receipt */}
                  <Link
                    className="btn btn-outline btn-sm"
                    href={`/receipt/${order.id}`}
                  >
                    Receipt
                  </Link>

                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => reorder(order)}
                  >
                    Reorder Bouquet
                  </button>
                </div>
              </article>
            );
          })}
      </div>
    </>
  );
}