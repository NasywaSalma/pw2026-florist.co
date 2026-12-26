"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Icon from "@/components/Icon";
import ProductCard, { ProductGridSkeleton } from "@/components/ProductCard";

export default function ShopCatalog() {
  const params = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cat, setCat] = useState(params.get("cat") || "all");
  const [query, setQuery] = useState(params.get("q") || "");
  const [sort, setSort] = useState("featured");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function loadCatalog() {
      try {
        const [productResponse, categoryResponse] = await Promise.all([
          fetch("/api/products", { signal, cache: "no-store" }),
          fetch("/api/categories", { signal, cache: "no-store" }),
        ]);
        const productResult = await productResponse.json();
        const categoryResult = await categoryResponse.json();
        if (!productResponse.ok || !productResult.success) {
          throw new Error(productResult.message || "Failed to load products.");
        }
        if (!categoryResponse.ok || !categoryResult.success) {
          throw new Error(categoryResult.message || "Failed to load categories.");
        }
        if (!signal.aborted) {
          setProducts(productResult.data || []);
          setCategories(categoryResult.data || []);
        }
      } catch (err) {
        if (signal.aborted) return;
        console.error("Shop catalog error:", err);
        setError(err.message || "Unable to load the flower collection.");
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }

    loadCatalog();
    return () => controller.abort();
  }, [retry]);

  if (loading) {
    return <ProductGridSkeleton count={6} cols="grid-3 mb-10" />;
  }

  if (error) {
    return (
      <div className="empty">
        <p>{error}</p>
        <button
          className="btn btn-primary mt-4"
          onClick={() => {
            setLoading(true);
            setError("");
            setRetry((value) => value + 1);
          }}
        >
          Try Again
        </button>
      </div>
    );
  }

  const q = query.trim().toLowerCase();
  const list = products
    .filter(
      (product) =>
        (cat === "all" || product.category === cat) &&
        (!q || `${product.name} ${product.desc || ""}`.toLowerCase().includes(q))
    )
    .sort((a, b) => {
      if (sort === "low") return a.price - b.price;
      if (sort === "high") return b.price - a.price;
      if (sort === "name") return a.name.localeCompare(b.name);
      return Number(b.featured) - Number(a.featured);
    });
  const filters = [
    ["all", "All Stems"],
    ...categories.map((category) => [category.id, category.name]),
  ];

  return (
    <>
      <div className="toolbar">
        <div className="pills">
          {filters.map(([id, name]) => (
            <button
              key={id}
              className={`pill ${id === cat ? "active" : ""}`}
              aria-pressed={id === cat}
              onClick={() => setCat(id)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="right flex-wrap items-center">
          <span className="count-label mr-2">
            {list.length} arrangement{list.length === 1 ? "" : "s"}
          </span>
          <div className="input-icon">
            <Icon name="search" />
            <input
              className="input"
              type="search"
              aria-label="Search stems or bouquets"
              placeholder="Search stems or bouquets…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <select
            className="select"
            style={{ width: "12rem" }}
            aria-label="Sort"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <option value="featured">Sort: Featured</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="name">Name: A–Z</option>
          </select>
        </div>
      </div>
      <div className="grid-3 mb-10">
        {list.length > 0 ? (
          list.map((product) => <ProductCard key={product.id} product={product} />)
        ) : (
          <div className="empty">
            No arrangements match your search. Try another stem or collection.
          </div>
        )}
      </div>
    </>
  );
}
