
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { browser } from "react-dom";

import Icon from "@/components/Icon";
import Photo from "@/components/Photo";

import {
  useDB,
  cartTotals,
  setQty,
  removeFromCart,
} from "@/lib/store";

import { unitPrice, sizeLabel } from "@/lib/data";
import { money, localISODate } from "@/lib/format";
import { toast } from "@/lib/toast";

const FIELDS = [
  {
    id: "recipient",
    label: "Recipient Full Name",
    placeholder: "Clara Vance",
  },
  {
    id: "email",
    label: "Email for Confirmation",
    placeholder: "clara@studio.com",
    type: "email",
    icon: "mail",
  },
  {
    id: "street",
    label: "Street Address",
    placeholder: "412 Valencia St, Apt 3B",
    full: true,
  },
  {
    id: "zip",
    label: "Postal Code",
    placeholder: "94103",
    inputMode: "numeric",
  },
  {
    id: "deliveryDate",
    label: "Preferred Delivery Date",
    type: "date",
  },
];

function validate(form, today) {
  const errors = {};

  if (!form.recipient.trim()) errors.recipient = true;
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = true;
  if (!form.street.trim()) errors.street = true;
  if (!/^\d{5}$/.test(form.zip.trim())) errors.zip = true;

  if (!form.deliveryDate || form.deliveryDate < today) {
    errors.deliveryDate = true;
  }

  return errors;
}

export default function Checkout() {
  use(browser("The cart is stored in localStorage."));

  const db = useDB();
  const router = useRouter();

  const [products, setProducts] = useState(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    fetch("/api/products", { cache: "no-store" })
      .then((response) => response.json())
      .then((result) => {
        if (!result.success) throw new Error(result.message);
        setProducts(result.data);
      })
      .catch(() => setLoadError(true));
  }, []);

  const [today] = useState(() => localISODate(new Date()));

  const [form, setForm] = useState(() => ({
    recipient: "",
    email: "",
    street: "",
    zip: "",
    deliveryDate: localISODate(new Date(Date.now() + 864e5)),
  }));

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  const totals = cartTotals(db.cart, products || []);
  const empty = db.cart.length === 0;

  const unavailable = db.cart.some(
    (item) => !products?.some((product) => product.id === item.pid)
  );

  const handlePlaceOrder = async () => {
    if (submitting || empty || unavailable) return;

    const found = validate(form, today);
    setErrors(found);
    setServerError("");

    if (Object.keys(found).length > 0) return;

    setSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          recipient: form.recipient.trim(),
          email: form.email.trim(),
          street: form.street.trim(),
          zip: form.zip.trim(),
          deliveryDate: form.deliveryDate,
          items: db.cart.map((item) => ({
            productId: item.pid,
            size: item.size,
            vase: Boolean(item.vase),
            quantity: item.qty,
            note: item.note || "",
          })),
        }),
      });

      const result = await response.json();

      if (response.status === 401) {
        toast("Please sign in before placing your order.");
        router.push("/login?callbackURL=/cart");
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to place your order."
        );
      }

      // Hapus item keranjang setelah pesanan berhasil disimpan.
      for (let i = db.cart.length - 1; i >= 0; i--) {
        removeFromCart(i);
      }

      toast(`Order #${result.data.orderNumber} placed — thank you!`);
      router.push("/orders");
    } catch (error) {
      console.error("Checkout error:", error);
      setServerError(
        error.message || "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadError) {
    return (
      <div className="empty">
        Unable to load your cart.{" "}
        <button
          className="btn btn-outline btn-sm"
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!products) {
    return <div className="empty">Loading your cart...</div>;
  }

  return (
    <div className="checkout">
      <div className="stack">
        <section className="card card-pad">
          <h2 className="card-title">Your Studio Bag</h2>

          {empty ? (
            <div className="empty p-8">
              Your studio bag is empty.{" "}
              <Link className="link-arrow" href="/shop">
                Browse arrangements <Icon name="arrowRight" />
              </Link>
            </div>
          ) : (
            db.cart.map((item, i) => {
              const p = products.find(
                (product) => product.id === item.pid
              );

              if (!p) {
                return (
                  <div
                    className="line-item"
                    key={`${item.pid}-${i}`}
                  >
                    <span className="error-text">
                      No longer available
                    </span>

                    <button
                      className="remove"
                      aria-label="Remove unavailable item"
                      onClick={() => removeFromCart(i)}
                      disabled={submitting}
                    >
                      <Icon name="trash" />
                    </button>
                  </div>
                );
              }

              return (
                <div
                  className="line-item"
                  key={`${item.pid}-${i}`}
                >
                  <Link
                    href={`/product/${p.id}`}
                    className="relative block h-14 w-14"
                  >
                    <Photo
                      src={p.img}
                      alt={p.name}
                      width={56}
                      height={56}
                    />
                  </Link>

                  <div>
                    <b>{p.name}</b>

                    <small>
                      {sizeLabel(item.size)} Wrap
                      {item.vase ? " + Stoneware Vase" : ""}
                    </small>

                    {item.note && <small>“{item.note}”</small>}
                  </div>

                  <div className="stepper">
                    <button
                      aria-label="Decrease"
                      onClick={() => setQty(i, item.qty - 1)}
                      disabled={submitting}
                    >
                      -
                    </button>

                    <span>{item.qty}</span>

                    <button
                      aria-label="Increase"
                      onClick={() => setQty(i, item.qty + 1)}
                      disabled={submitting || item.qty >= p.stock}
                    >
                      +
                    </button>
                  </div>

                  <span className="amt">
                    {money(
                      unitPrice(p, item.size, item.vase) * item.qty
                    )}
                  </span>

                  <button
                    className="remove"
                    aria-label="Remove"
                    onClick={() => removeFromCart(i)}
                    disabled={submitting}
                  >
                    <Icon name="trash" />
                  </button>
                </div>
              );
            })
          )}
        </section>

        <form
          className="card card-pad"
          noValidate
          onSubmit={(event) => event.preventDefault()}
        >
          <h2 className="card-title">Delivery Details</h2>

          <div className="form-grid">
            {FIELDS.map((f) => {
              const input = (
                <input
                  id={f.id}
                  className={`input ${errors[f.id] ? "invalid" : ""}`}
                  type={f.type || "text"}
                  inputMode={f.inputMode}
                  placeholder={f.placeholder}
                  min={f.type === "date" ? today : undefined}
                  value={form[f.id]}
                  disabled={submitting}
                  onChange={(event) => {
                    setForm({
                      ...form,
                      [f.id]: event.target.value,
                    });

                    setErrors({
                      ...errors,
                      [f.id]: false,
                    });
                  }}
                />
              );

              return (
                <div
                  key={f.id}
                  className={`field ${f.full ? "full" : ""}`}
                >
                  <label htmlFor={f.id}>{f.label}</label>

                  {f.icon ? (
                    <div className="input-icon">
                      <Icon name={f.icon} />
                      {input}
                    </div>
                  ) : (
                    input
                  )}
                </div>
              );
            })}
          </div>

          {Object.keys(errors).some((key) => errors[key]) && (
            <p className="error-text mt-3">
              Please complete the highlighted delivery details
              (valid email, 5-digit postal code, date from today).
            </p>
          )}

          {serverError && (
            <p className="error-text mt-3">
              {serverError}
            </p>
          )}
        </form>
      </div>

      <aside className="card card-pad sticky">
        <h2 className="card-title">Order Summary</h2>

        <div className="summary-rows">
          <div className="row">
            <span>Subtotal</span>
            <span>{money(totals.subtotal)}</span>
          </div>

          <div className="row">
            <span>Studio Courier Delivery</span>
            <span>{money(totals.delivery)}</span>
          </div>

          <div className="row">
            <span>Estimated Tax</span>
            <span>{money(totals.tax)}</span>
          </div>

          <div className="row total">
            <span>Total</span>
            <span>{money(totals.total)}</span>
          </div>
        </div>

        <button
          className="btn btn-primary btn-block btn-lg mt-5 disabled:opacity-50"
          disabled={empty || unavailable || submitting}
          onClick={handlePlaceOrder}
        >
          {submitting
            ? "Processing Order..."
            : `Place Order — ${money(totals.total)}`}
        </button>

        <p className="fine">
          100% freshness guarantee. Free studio replacement within 48 hours.
        </p>
      </aside>
    </div>
  );
}
