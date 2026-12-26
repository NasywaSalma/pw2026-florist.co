"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard, { ProductGridSkeleton } from "@/components/ProductCard";

export default function ShopCatalog() {
  const params = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cat, setCat] = useState(params.get("cat") || "all");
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

  const list = products.filter(
    (product) => cat === "all" || product.category === cat
  );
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
        <div className="right items-center">
          <span className="count-label mr-2">
            {list.length} arrangement{list.length === 1 ? "" : "s"}
          </span>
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
