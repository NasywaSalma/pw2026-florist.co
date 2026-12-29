
"use client";

import { use, useEffect, useState } from "react";
import Photo from "@/components/Photo";
import StatusBadge from "@/components/StatusBadge";
import { STATUSES, sizeLabel } from "@/lib/data";
import { money, fmtDate, fmtTime } from "@/lib/format";
import { toast } from "@/lib/toast";

const STEPS = ["Preparing", "Out for Delivery", "Delivered"];

export default function OrderDetail({ params }) {
  const { id } = use(params);

  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState(STATUSES[0]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchOrder() {
      try {
        const response = await fetch(`/api/admin/orders/${id}`, {
          cache: "no-store",
        });
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load order.");
        }

        if (active) {
          setOrder(result.data);
          setStatus(result.data.status);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchOrder();

    return () => {
      active = false;
    };
  }, [id]);

  const save = async () => {
    try {
      setSaving(true);

      const response = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update status.");
      }

      setOrder((previous) => ({
        ...previous,
        status: result.data.status,
      }));

      toast(`#${order.orderNumber} marked as ${status}`);
    } catch (err) {
      toast(err.message || "Unable to update status.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="empty">Loading order...</div>;
  if (error) return <div className="empty">{error}</div>;
  if (!order) return <div className="empty">Order #{id} was not found.</div>;

  const reached = STEPS.indexOf(order.status);

  return (
    <>
      <div className="admin-head items-end">
        <div className="flex flex-wrap items-center gap-3.5">
          <h1 className="font-mono text-[32px] font-semibold">
            #{order.orderNumber}
          </h1>
          <StatusBadge status={order.status} />
        </div>

        <span className="text-[12.5px]">
          Placed {fmtDate(order.createdAt)} at {fmtTime(order.createdAt)}
        </span>
      </div>

      <div className="detail-grid">
        <div className="stack">
          <section className="card card-pad">
            <h2 className="card-title">Arranged Items</h2>

            <div className="summary-rows gap-0">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="line-item grid-cols-[48px_1fr_auto]"
                >
                  <Photo
                    src={item.product?.image || "/img/hero.jpg"}
                    alt={item.name}
                    width={48}
                    height={48}
                    className="!h-12 !w-12"
                  />

                  <div>
                    <b>{item.name}</b>
                    <small>
                      {sizeLabel(item.size)} Wrap
                      {item.vase ? " + Vase" : ""}
                      {" · Qty "}
                      {item.quantity}
                    </small>
                  </div>

                  <span className="amt">
                    {money(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}

              <div className="row border-b border-line py-3">
                <span>Studio Courier Delivery</span>
                <span>{money(order.deliveryFee)}</span>
              </div>

              {order.tax > 0 && (
                <div className="row border-b border-line py-3">
                  <span>Tax</span>
                  <span>{money(order.tax)}</span>
                </div>
              )}

              <div className="row items-baseline pt-3.5">
                <span className="text-sm font-bold">Total Paid</span>
                <span className="text-xl">{money(order.total)}</span>
              </div>
            </div>
          </section>

          <section className="card card-pad">
            <h2 className="card-title">Delivery &amp; Recipient</h2>

            <b className="text-[15px]">{order.recipient}</b>
            <p className="mt-2.5 mb-2 text-[13px]">{order.address}</p>
            <p className="mono text-xs">{order.email}</p>

            <p className="muted mt-2 text-xs">
              Requested delivery: {fmtDate(order.deliveryDate)}
            </p>

            {order.note && (
              <div className="note-box">
                <small>Gift Note</small>“{order.note}”
              </div>
            )}
          </section>
        </div>

        <section className="card card-pad">
          <h2 className="card-title">Update Fulfillment</h2>

          <div className="field">
            <label htmlFor="status">Order Status</label>
            <select
              id="status"
              className="select"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              disabled={saving}
            >
              {STATUSES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>

          <button
            className="btn btn-primary btn-block mt-4"
            onClick={save}
            disabled={saving || status === order.status}
          >
            {saving ? "Saving..." : "Save Status"}
          </button>

          <ul className="timeline">
            {STEPS.map((step, index) => (
              <li
                key={step}
                className={
                  order.status !== "Cancelled" && index <= reached
                    ? "done"
                    : ""
                }
              >
                {step}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
