import assert from "node:assert/strict";
import test from "node:test";
import { isValidMessage, isValidProduct } from "../lib/validation.js";

const product = {
  name: "Rose",
  category: "seasonal",
  desc: "Red",
  price: 50,
  stock: 3,
  img: "/img/hero.jpg",
};

const message = {
  name: "Clara",
  email: "clara@studio.com",
  topic: "Event",
  message: "Hello",
};

test("produk: menerima data benar, menolak data salah", () => {
  assert.equal(isValidProduct(product), true);
  for (const wrong of [{ name: 123 }, { name: " " }, { price: 0 }, { price: "abc" }, { price: 1e8 }, { stock: -1 }, { stock: 1.5 }, { img: "https://situs-lain.com/a.jpg" }]) {
    assert.equal(isValidProduct({ ...product, ...wrong }), false, JSON.stringify(wrong));
  }
  assert.equal(isValidProduct(null), false);
});

test("pesan kontak: menolak email salah dan pesan terlalu panjang", () => {
  assert.equal(isValidMessage(message), true);
  assert.equal(isValidMessage({ ...message, email: "clara" }), false);
  assert.equal(isValidMessage({ ...message, message: "a".repeat(2001) }), false);
  assert.equal(isValidMessage(null), false);
});
