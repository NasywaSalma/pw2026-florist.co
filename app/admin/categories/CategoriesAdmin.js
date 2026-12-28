"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import Modal, { ConfirmDialog } from "@/components/Modal";
import { toast } from "@/lib/toast";

function CategoryForm({ category, categories, onClose, onSaved }) {
  const isNew = !category;
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.id ?? "");
  const [desc, setDesc] = useState(category?.desc ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const slugify = (value) =>
    value
      .toLowerCase()
      .trim()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !desc.trim()) {
      return setError("Name and description are required.");
    }
    if (isNew && categories.some((c) => c.id === slugify(slug || name))) {
      return setError("A category with this slug already exists.");
    }
    setSaving(true);
    setError("");
    try {
      const url = isNew
        ? "/api/categories"
        : `/api/categories/${category.id}`;
      const response = await fetch(url, {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          desc: desc.trim(),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to save category.");
      }
      toast(
        isNew
          ? `${name.trim()} category added`
          : `${name.trim()} updated`
      );
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message || "Unable to save category.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={isNew ? "Add Category" : "Edit Category"}
      onClose={onClose}
    >
      <form noValidate onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field full">
            <label htmlFor="cName">Category Name</label>
            <input
              id="cName"
              className={`input ${error && !name.trim() ? "invalid" : ""}`}
              value={name}
              autoFocus
              onChange={(e) => {
                setName(e.target.value);
                if (isNew) setSlug(slugify(e.target.value));
              }}
            />
          </div>
          <div className="field full">
            <label htmlFor="cSlug">URL Slug</label>
            <input
              id="cSlug"
              className="input mono"
              readOnly={!isNew}
              placeholder="auto from name"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
          </div>
          <div className="field full">
            <label htmlFor="cDesc">Description</label>
            <textarea
              id="cDesc"
              className={`textarea min-h-20 ${error && !desc.trim() ? "invalid" : ""}`}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
          </div>
        </div>
        {error && <p className="error-text -mt-2.5 mb-3.5">{error}</p>}
        <div className="actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving
              ? "Saving..."
              : isNew
                ? "Add Category"
                : "Save Changes"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function CategoriesAdmin() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchData() {
    try {
      const [categoryResponse, productResponse] = await Promise.all([
        fetch("/api/categories", { cache: "no-store" }),
        fetch("/api/products", { cache: "no-store" }),
      ]);
      const [categoryResult, productResult] = await Promise.all([
        categoryResponse.json(),
        productResponse.json(),
      ]);
      if (!categoryResponse.ok || !categoryResult.success) {
        throw new Error(categoryResult.message || "Failed to load categories.");
      }
      if (!productResponse.ok || !productResult.success) {
        throw new Error(productResult.message || "Failed to load products.");
      }
      setError("");
      setCategories(categoryResult.data);
      setProducts(productResult.data);
    } catch (err) {
      setError(err.message || "Unable to load category data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- setState baru jalan setelah await
    fetchData();
  }, []);

  const countFor = (id) =>
    products.filter((p) => p.category === id).length;

  const askDelete = (category) => {
    const count = countFor(category.id);
    if (count > 0) {
      toast(
        `Move or delete the ${count} product${count === 1 ? "" : "s"} in ${category.name} first`
      );
    } else {
      setDeleting(category);
    }
  };

  async function handleDelete() {
    if (!deleting) return;
    try {
      const response = await fetch(
        `/api/categories/${deleting.id}`,
        { method: "DELETE" }
      );
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to delete category.");
      }
      toast(`${deleting.name} deleted`);
      setDeleting(null);
      await fetchData();
    } catch (err) {
      toast(err.message || "Unable to delete category.");
      setDeleting(null);
    }
  }

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Category Management</h1>
          <p>
            Organize seasonal collections and storefront navigation filters.
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setEditing("new")}
        >
          <Icon name="plus" />
          Add Category
        </button>
      </div>
      {loading && <div className="empty">Loading categories...</div>}
      {!loading && error && (
        <div className="empty">{error}</div>
      )}
      {!loading && !error && (
        <div className="grid-2">
          {categories.length === 0 && (
            <div className="empty">
              No categories yet. Add one to organise the catalog.
            </div>
          )}
          {categories.map((c) => {
            const n = countFor(c.id);
            return (
              <div key={c.id} className="card cat-card">
                <div className="top">
                  <h3>{c.name}</h3>
                  <span className="badge badge-green badge-mono">
                    {n} item{n === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="slug">
                  <Link href={`/shop?cat=${c.id}`}>
                    /shop/{c.id}
                  </Link>
                </div>
                <p>{c.desc}</p>
                <div className="actions">
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => setEditing(c)}
                  >
                    Edit
                  </button>
                  <button
                      className="btn btn-danger btn-sm"
                    onClick={() => askDelete(c)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {editing && (
        <CategoryForm
          category={editing === "new" ? null : editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={fetchData}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          text="This removes the collection and its storefront filter."
          onClose={() => setDeleting(null)}
          onConfirm={handleDelete}
        />
      )}
    </>
  );
}
