"use client";

import { useState } from "react";
import Modal from "@/components/Modal";
import Photo from "@/components/Photo";
import { toast } from "@/lib/toast";

const IMAGES = [
  "meadow-sage",
  "marigold-olive",
  "atelier-orchid",
  "garden-peony",
  "sunlit-mimosa",
  "lavender-oat",
  "hero",
].map((n) => `/img/${n}.jpg`);

function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const img = new window.Image();

      img.onload = () => {
        const scale = Math.min(
          1,
          700 / Math.max(img.width, img.height)
        );

        const canvas = document.createElement("canvas");
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;

        canvas
          .getContext("2d")
          .drawImage(img, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };

      img.onerror = reject;
      img.src = reader.result;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ProductForm({
  product,
  categories,
  onClose,
  onSaved,
}) {
  const isNew = !product;

  const [form, setForm] = useState(() => ({
    name: product?.name ?? "",
    category: product?.category ?? categories[0]?.id ?? "",
    price: product?.price ?? "",
    stock: product?.stock ?? 10,
    img: product?.img ?? IMAGES[0],
    desc: product?.desc ?? "",
    long: product?.long ?? "",
    care: product?.care ?? "",
  }));

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) =>
    setForm((previous) => ({
      ...previous,
      [key]: e.target.value,
    }));

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    try {
      const image = await readImage(file);

      setForm((previous) => ({
        ...previous,
        img: image,
      }));
    } catch {
      toast("Unable to read uploaded image.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const found = {};

    if (!form.name.trim()) found.name = true;
    if (!form.category) found.category = true;
    if (!(Number(form.price) > 0)) found.price = true;

    if (
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      found.stock = true;
    }

    if (!form.desc.trim()) found.desc = true;

    setErrors(found);

    if (Object.keys(found).length > 0) return;

    const data = {
      name: form.name.trim(),
      category: form.category,
      price: Math.round(Number(form.price) * 100) / 100,
      stock: Number(form.stock),
      img: form.img,
      desc: form.desc.trim(),
      long: form.long.trim(),
      care: form.care.trim(),
    };

    setSaving(true);

    try {
      const response = await fetch(
        isNew ? "/api/products" : `/api/products/${product.id}`,
        {
          method: isNew ? "POST" : "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to save product."
        );
      }

      toast(
        isNew
          ? `${data.name} added to the catalog`
          : `${data.name} updated`
      );

      await onSaved?.();
      onClose();
    } catch (error) {
      toast(error.message || "Unable to save product.");
    } finally {
      setSaving(false);
    }
  };

  const cls = (key, base = "input") =>
    `${base} ${errors[key] ? "invalid" : ""}`;

  const uploaded = !IMAGES.includes(form.img);

  return (
    <Modal
      title={isNew ? "Add Product" : "Edit Product"}
      onClose={onClose}
    >
      <form noValidate onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field full">
            <label htmlFor="pName">Arrangement Name</label>
            <input
              id="pName"
              className={cls("name")}
              value={form.name}
              onChange={set("name")}
              autoFocus
            />
          </div>

          <div className="field">
            <label htmlFor="pCat">Category</label>
            <select
              id="pCat"
              className={`select ${
                errors.category ? "invalid" : ""
              }`}
              value={form.category}
              onChange={set("category")}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="pPrice">Price (IDR)</label>
            <input
              id="pPrice"
              type="number"
              min="1"
              step="0.01"
              className={cls("price")}
              value={form.price}
              onChange={set("price")}
            />
          </div>

          <div className="field">
            <label htmlFor="pStock">Stock</label>
            <input
              id="pStock"
              type="number"
              min="0"
              step="1"
              className={cls("stock")}
              value={form.stock}
              onChange={set("stock")}
            />
          </div>

          <div className="field">
            <label htmlFor="pImg">Photo</label>
            <select
              id="pImg"
              className="select"
              value={form.img}
              onChange={set("img")}
            >
              {IMAGES.map((src) => (
                <option key={src} value={src}>
                  {src.replace("/img/", "")}
                </option>
              ))}

              {uploaded && (
                <option value={form.img}>
                  Uploaded photo
                </option>
              )}
            </select>
          </div>

          <div className="field full grid-cols-[64px_1fr] items-center gap-3">
            <Photo
              src={form.img}
              alt=""
              width={64}
              height={64}
              className="preview"
            />

            <input
              className="input"
              type="file"
              accept="image/*"
              onChange={handleUpload}
              aria-label="Upload photo"
            />
          </div>

          <div className="field full">
            <label htmlFor="pDesc">
              Short Description
            </label>
            <input
              id="pDesc"
              className={cls("desc")}
              value={form.desc}
              onChange={set("desc")}
            />
          </div>

          <div className="field full">
            <label htmlFor="pLong">
              Product Page Description
            </label>
            <textarea
              id="pLong"
              className="textarea min-h-[70px]"
              value={form.long}
              onChange={set("long")}
            />
          </div>

          <div className="field full">
            <label htmlFor="pCare">
              Stem Composition &amp; Care
            </label>
            <textarea
              id="pCare"
              className="textarea min-h-[70px]"
              value={form.care}
              onChange={set("care")}
            />
          </div>
        </div>

        {Object.keys(errors).length > 0 && (
          <p className="error-text -mt-2.5 mb-3.5">
            Please fill in the highlighted fields.
          </p>
        )}

        <div className="actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            className="btn btn-primary"
            type="submit"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : isNew
                ? "Add Product"
                : "Save Changes"}
          </button>
        </div>
      </form>
    </Modal>
  );
}