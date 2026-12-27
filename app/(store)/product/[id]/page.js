import { Suspense } from "react";
import ProductDetail from "./ProductDetail";

export const metadata = { title: "Arrangement" };

function DetailSkeleton() {
  return (
    <div className="wrap pt-10">
      <div className="pd mt-[22px] animate-pulse">
        <div className="gallery bg-bg-alt" />
        <div>
          <div className="h-9 w-2/3 rounded bg-bg-alt" />
          <div className="mt-5 h-4 w-full rounded bg-bg-alt" />
          <div className="mt-2 h-4 w-4/5 rounded bg-bg-alt" />
        </div>
      </div>
    </div>
  );
}

export default function ProductPage({ params }) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <ProductDetail params={params} />
    </Suspense>
  );
}
