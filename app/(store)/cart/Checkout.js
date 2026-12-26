
"use client";

import Link from "next/link";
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
import { money } from "@/lib/format";

export default function Checkout() {
  use(browser("The cart is stored in localStorage."));

  const db = useDB();

  const [products, setProducts] = useState(null);
  const [loadError, setLoadError] = useState(false);

  // Harga dan stok selalu dari database, keranjang hanya menyimpan id produk.
  useEffect(() => {
    fetch("/api/products", { cache: "no-store" })
      .then((response) => response.json())
      .then((result) => {
        if (!result.success) throw new Error(result.message);
        setProducts(result.data);
      })
      .catch(() => setLoadError(true));
  }, []);

  const totals = cartTotals(db.cart, products || []);
  const empty = db.cart.length === 0;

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
                    >
                      -
                    </button>

                    <span>{item.qty}</span>

                    <button
                      aria-label="Increase"
                      onClick={() => setQty(i, item.qty + 1)}
                      disabled={item.qty >= p.stock}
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
                  >
                    <Icon name="trash" />
                  </button>
                </div>
              );
            })
          )}
        </section>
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

        <p className="fine">
          100% freshness guarantee. Free studio replacement within 48 hours.
        </p>
      </aside>
    </div>
  );
}
