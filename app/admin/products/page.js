
import { Suspense } from "react";
import ProductsAdmin from "./ProductsAdmin";

export const metadata = { title: "Products" };

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<div className="card h-72 animate-pulse" />}>
      <ProductsAdmin />
    </Suspense>
  );
}
