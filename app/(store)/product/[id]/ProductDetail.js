"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import Icon from "@/components/Icon";
import Photo from "@/components/Photo";
import { money } from "@/lib/format";
export default function ProductDetail({ params }) {
  const { id } = use(params);
  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function loadProduct() {
      setLoading(true);
      setError("");
      try {
        const [productResponse, categoryResponse] = await Promise.all([
          fetch(`/api/products/${encodeURIComponent(id)}`, {
            signal: controller.signal,
            cache: "no-store",
          }),
          fetch("/api/categories", {
            signal: controller.signal,
            cache: "no-store",
          }),
        ]);
        const productResult = await productResponse.json();
        const categoryResult = await categoryResponse.json();
        if (!productResponse.ok || !productResult.success) {
          if (productResponse.status === 404) {
            setProduct(null);
            setCategories([]);
            return;
          }
          throw new Error(productResult.message || "Failed to load product.");
        }
        if (!categoryResponse.ok || !categoryResult.success) {
          throw new Error(categoryResult.message || "Failed to load categories.");
        }
        setProduct(productResult.data);
        setCategories(categoryResult.data || []);
      } catch (err) {
        if (err.name === "AbortError") return;
        console.error("Product detail error:", err);
        setError(err.message || "Unable to load this arrangement.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }
    loadProduct();
    return () => controller.abort();
  }, [id, retry]);
  if (loading) {
    return (
      <div className="wrap pt-10">
        <div className="pd animate-pulse">
          <div className="gallery bg-bg-alt" />
          <div className="stack">
            <div className="h-8 w-2/3 rounded bg-bg-alt" />
            <div className="h-4 w-full rounded bg-bg-alt" />
            <div className="h-20 rounded bg-bg-alt" />
          </div>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="wrap py-20">
        <div className="empty">
          <p>{error}</p>
          <button className="btn btn-primary mt-4" onClick={() => setRetry((value) => value + 1)}>
            Try Again
          </button>
          <Link className="link-arrow mt-4" href="/shop">
            Back to Shop <Icon name="arrowRight" />
          </Link>
        </div>
      </div>
    );
  }
  if (!product) {
    return (
      <div className="wrap py-20">
        <div className="empty">
          This arrangement is no longer in the catalog.{" "}
          <Link className="link-arrow" href="/shop">
            Browse arrangements <Icon name="arrowRight" />
          </Link>
        </div>
      </div>
    );
  }
  const category = categories.find((item) => item.id === product.category);
  const soldOut = product.stock <= 0;
  return (
    <div className="wrap pt-10">
      <title>{`${product.name} — florist.co`}</title>
      <div className="crumbs">
        <Link href="/">Home</Link>/<Link href={`/shop?cat=${product.category}`}>{category ? category.name : "Shop"}</Link>/<span>{product.name}</span>
      </div>
      <div className="pd mt-[22px]">
        <div>
          <div className="gallery relative">
            <Photo src={product.img || "/img/hero.jpg"} alt={product.name} fill preload sizes="(max-width: 760px) 100vw, 480px" className="object-cover" />
          </div>
          <div className="card card-muted care">
            <h4>Stem Composition &amp; Care</h4>
            <p>{product.care || product.desc}</p>
          </div>
        </div>
        <div>
          <div className="title-row">
            <h1>{product.name}</h1>
            <span className="price">{money(product.price)}</span>
          </div>
          <p className="summary">{product.long || product.desc}</p>
          <div className="qty-inline">
            <span className="muted font-normal">{soldOut ? "Out of stock" : `${product.stock} in stock`}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
