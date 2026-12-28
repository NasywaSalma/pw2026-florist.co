import assert from "node:assert/strict";
import test from "node:test";
import { unitPrice } from "../lib/data.js";
import { money } from "../lib/format.js";

test("harga satuan: ukuran, vas, dan batas minimal", () => {
  assert.equal(unitPrice({ price: 68 }, "classic", false), 68);
  assert.equal(unitPrice({ price: 68 }, "grand", true), 112);
  assert.equal(unitPrice({ price: 12 }, "petite", false), 10);
});

test("format uang memakai dua angka desimal", () => {
  assert.match(money("71.675"), /\d+\.\d{2}$/);
});
