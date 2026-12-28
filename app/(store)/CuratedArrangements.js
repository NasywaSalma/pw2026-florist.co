"use client";

import { useState } from "react";
import ProductCard from "@/components/ProductCard";

/* Home page product grid with category filter pills (first four arrangements) */
export default function CuratedArrangements({ products, categories }) {
  const [current, setCurrent] = useState("all");

  const filters = [["all", "All Stems"], ...categories.map((c) => [c.id, c.name])];
  const list = products
  .filter((p) => current === "all" || p.category === current)
  .slice(0, 4);

  return (
    <>
    <div className="section-head">

    <div>
    <h2>Curated Arrangements</h2>
    <p>Select a bouquet to customize stem size, ceramic vessel, and gift note.</p>
    </div>
    <div className="pills">
    {filters.map(([id, name]) => (
      <button key={id} className={`pill ${id === current ? "active" : ""}`} onClick={() => setCurrent(id)}>
      {name}
      </button>
    ))}
    </div>
    </div>
    <div className="grid-4">
    {list.length ? (
      list.map((p) => <ProductCard key={p.id} product={p} />)
    ) : (
      <div className="empty">No arrangements in this collection yet.</div>
    )}
    </div>
    </>
  );
}
