
/* Keranjang belanja di localStorage. Data lain (produk, kategori, pesanan)
   dibaca dari database lewat /api.
   Komponen yang memakai useDB() dibungkus <Suspense>. */

import { useSyncExternalStore } from "react";
import { DELIVERY_FEE, TAX_RATE, unitPrice } from "./data";

const KEY = "florist_cart_v1";
const EMPTY = { cart: [] };
const listeners = new Set();

let cache = null;

function read() {
  if (cache) return cache;

  try {
    cache = JSON.parse(localStorage.getItem(KEY)) || EMPTY;
  } catch {
    cache = EMPTY;
  }

  return cache;
}

function subscribe(listener) {
  listeners.add(listener);

  const onStorage = (event) => {
    if (event.key === KEY) {
      cache = null; // tab lain mengubah data
      listener();
    }
  };

  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Hook untuk membaca keranjang: useDB().cart */
export function useDB() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** Ubah keranjang: fn menerima salinan yang boleh dimutasi. */
function update(fn) {
  const next = structuredClone(read());

  fn(next);
  cache = next;

  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage penuh / tidak tersedia: data tetap ada di memori */
  }

  listeners.forEach((listener) => listener());
}

export const cartCount = (db) =>
  db.cart.reduce((n, item) => n + item.qty, 0);

export function cartTotals(cart, products) {
  const subtotal = cart.reduce((sum, item) => {
    const p = products.find((product) => product.id === item.pid);

    return p
      ? sum + unitPrice(p, item.size, item.vase) * item.qty
      : sum;
  }, 0);

  const delivery = subtotal > 0 ? DELIVERY_FEE : 0;
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;

  return {
    subtotal,
    delivery,
    tax,
    total: subtotal + delivery + tax,
  };
}

export function addToCart(item) {
  update((db) => {
    const note = item.note || "";

    const same = db.cart.find(
      (c) =>
        c.pid === item.pid &&
        c.size === item.size &&
        c.vase === item.vase &&
        (c.note || "") === note
    );

    if (same) {
      same.qty += item.qty || 1;
    } else {
      db.cart.push({
        size: "classic",
        vase: false,
        qty: 1,
        ...item,
        note,
      });
    }
  });
}

export function setQty(index, qty) {
  update((db) => {
    if (qty <= 0) {
      db.cart.splice(index, 1);
    } else {
      db.cart[index].qty = qty;
    }
  });
}

export function removeFromCart(index) {
  update((db) => {
    db.cart.splice(index, 1);
  });
}
