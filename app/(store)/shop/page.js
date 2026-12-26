import { Suspense } from "react";
import { ProductGridSkeleton } from "@/components/ProductCard";
import ShopCatalog from "./ShopCatalog";

export const metadata = {
  title: "Shop All Flowers",
  description:
    "Explore the florist.co flower collection. Discover beautiful floral arrangements for birthdays, anniversaries, weddings, and meaningful moments.",
};

export default function ShopPage() {
  return (
    <main className="wrap">
      <div className="page-head">
        <h1>Shop All Flowers</h1>
        <p className="lead">
          Discover thoughtfully arranged flowers for every occasion.
          Explore our collection and find the perfect blooms to make
          every moment meaningful.
        </p>
      </div>
      <Suspense fallback={<ProductGridSkeleton count={6} cols="grid-3" />}>
        <ShopCatalog />
      </Suspense>
    </main>
  );
}
