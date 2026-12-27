"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import Icon from "@/components/Icon";
import Photo from "@/components/Photo";
import { addToCart } from "@/lib/store";
import { SIZES, VASE_PRICE, unitPrice, sizeLabel } from "@/lib/data";
import { money } from "@/lib/format";
import { toast } from "@/lib/toast";
export default function ProductDetail({ params }) {
  const { id } = use(params);
  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [size, setSize] = useState("classic");
  const [vase, setVase] = useState(false);
  const [note, setNote] = useState("");
  const [qty, setQty] = useState(1);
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
  const unit = unitPrice(product, size, vase);
  const soldOut = product.stock <= 0;
  const maxQty = Math.max(0, product.stock);

  const handleAdd = () => {
    if (soldOut || qty > product.stock) return;
    addToCart({
      pid: product.id,
      size,
      vase,
      note: note.trim(),
      qty,
    });
    toast(`${product.name} (${sizeLabel(size)}) added to your cart`);
  };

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
            <span className="price">{money(unitPrice(product, size, false))}</span>
          </div>
          <p className="summary">{product.long || product.desc}</p>
          <div className="opt-label">Select Arrangement Size</div>
          <div className="sizes">
            {SIZES.map((s) => (
              <button
                key={s.key}
                type="button"
                className={`size ${s.key === size ? "active" : ""}`}
                onClick={() => setSize(s.key)}
              >
                {s.label}
                <span>{money(unitPrice(product, s.key, false))}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className={`addon ${vase ? "active" : ""}`}
            onClick={() => setVase(!vase)}
            aria-pressed={vase}
          >
            <span className="left">
              <span className="radio" />
              <span>
                <b>Add Matte Stoneware Vase</b>
                Arrives arranged in water
              </span>
            </span>
            <span className="price">+{money(VASE_PRICE)}</span>
          </button>
          <div className="opt-label">
            <label htmlFor="note">Gift Card Message (Optional)</label>
            <span className="mono muted">{note.length} / 160</span>
          </div>
          <textarea
            id="note"
            className="textarea min-h-[74px]"
            maxLength={160}
            placeholder="Write a warm note for the studio card…"
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
          <div className="qty-inline">
            Quantity
            <div className="stepper">
              <button
                type="button"
                aria-label="Decrease"
                onClick={() => setQty(Math.max(1, qty - 1))}
                disabled={qty <= 1}
              >
                −
              </button>
              <span>{qty}</span>
              <button
                type="button"
                aria-label="Increase"
                onClick={() => setQty(Math.min(maxQty, qty + 1))}
                disabled={soldOut || qty >= maxQty}
              >
                +
              </button>
            </div>
            <span className="muted font-normal">{soldOut ? "Out of stock" : `${product.stock} in stock`}</span>
          </div>
          <div className="buy">
            <button
              className="btn btn-primary btn-lg disabled:opacity-50"
              onClick={handleAdd}
              disabled={soldOut}
            >
              <Icon name="bag" />
              Add to Cart — {money(unit * qty)}
            </button>
            <Link className="btn btn-outline btn-lg" href="/cart">
              Go to Checkout
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
