"use client";

import { useEffect, useState } from "react";
import ProductCard, { ProductGridSkeleton } from "@/components/ProductCard";

export default function ShopCatalog() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function loadCatalog() {
      try {
        const productResponse = await fetch("/api/products", { signal, cache: "no-store" });
        const productResult = await productResponse.json();
        if (!productResponse.ok || !productResult.success) {
          throw new Error(productResult.message || "Failed to load products.");
        }
        if (!signal.aborted) {
          setProducts(productResult.data || []);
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

  return (
    <div className="grid-3 mb-10">
      {products.length > 0 ? (
        products.map((product) => <ProductCard key={product.id} product={product} />)
      ) : (
        <div className="empty">No arrangements yet.</div>
      )}
    </div>
  );
}
