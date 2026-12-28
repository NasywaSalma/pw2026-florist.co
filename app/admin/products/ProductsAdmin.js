"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import Photo from "@/components/Photo";
import { ConfirmDialog } from "@/components/Modal";
import ProductForm from "./ProductForm";
import { money } from "@/lib/format";
import { toast } from "@/lib/toast";

export default function ProductsAdmin() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchData() {
    try {
      const [productResponse, categoryResponse] =
        await Promise.all([
          fetch("/api/products", { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
        ]);

      const [productResult, categoryResult] =
        await Promise.all([
          productResponse.json(),
          categoryResponse.json(),
        ]);

      if (!productResponse.ok || !productResult.success) {
        throw new Error(
          productResult.message || "Failed to load products."
        );
      }

      if (!categoryResponse.ok || !categoryResult.success) {
        throw new Error(
          categoryResult.message || "Failed to load categories."
        );
      }

      setError("");
      setProducts(productResult.data);
      setCategories(categoryResult.data);
    } catch (err) {
      setError(err.message || "Unable to load products.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- setState baru jalan setelah await
    fetchData();
  }, []);

  const findCategory = (id) =>
    categories.find((category) => category.id === id);

  const q = query.trim().toLowerCase();

  const list = [...products]
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .filter(
      (p) =>
        !q ||
        `${p.name} ${findCategory(p.category)?.name || ""}`
          .toLowerCase()
          .includes(q)
    );

  async function handleDelete() {
    if (!deleting) return;

    try {
      const response = await fetch(
        `/api/products/${deleting.id}`,
        { method: "DELETE" }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to delete product."
        );
      }

      toast(`${deleting.name} deleted`);
      setDeleting(null);
      await fetchData();
    } catch (err) {
      toast(err.message || "Unable to delete product.");
      setDeleting(null);
    }
  }

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Product Management</h1>
          <p>
            Create, edit, or archive floral arrangements in
            the storefront catalog.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => setEditing("new")}
        >
          <Icon name="plus" />
          Add Product
        </button>
      </div>

      <div className="card table-card">
        <div className="tools">
          <div className="input-icon">
            <Icon name="search" />

            <input
              className="input"
              type="search"
              placeholder="Filter products..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <span className="count-label">
            {list.length} product
            {list.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Arrangement</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th className="right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr>
                  <td
                    colSpan={5}
                    className="muted py-8 text-center"
                  >
                    Loading products...
                  </td>
                </tr>
              )}

              {!loading && error && (
                <tr>
                  <td
                    colSpan={5}
                    className="muted py-8 text-center"
                  >
                    {error}
                  </td>
                </tr>
              )}

              {!loading && !error && list.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="muted py-8 text-center"
                  >
                    No products found.
                  </td>
                </tr>
              )}

              {!loading &&
                !error &&
                list.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="prod">
                        <Photo
                          src={p.img}
                          alt=""
                          width={34}
                          height={34}
                        />
                        {p.name}
                      </div>
                    </td>

                    <td>
                      {findCategory(p.category)?.name || "—"}
                    </td>

                    <td className="mono">
                      {money(p.price)}
                    </td>

                    <td>
                      {p.stock > 0 ? (
                        <span className="badge badge-green badge-mono">
                          {p.stock} in stock
                        </span>
                      ) : (
                        <span className="badge badge-red badge-mono">
                          Sold out
                        </span>
                      )}
                    </td>

                    <td>
                      <div className="actions">
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => setEditing(p)}
                        >
                          Edit
                        </button>

                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => setDeleting(p)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <ProductForm
          product={editing === "new" ? null : editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={fetchData}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          text="This removes the arrangement from the storefront catalog and from any cart."
          onClose={() => setDeleting(null)}
          onConfirm={handleDelete}
        />
      )}
    </>
  );
}