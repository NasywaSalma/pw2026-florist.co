import { Suspense } from "react";
import CategoriesAdmin from "./CategoriesAdmin";

export const metadata = { title: "Categories" };

export default function AdminCategoriesPage() {

  return (
    <Suspense fallback={<div className="grid-2"><div className="card h-40 animate-pulse" /><div className="card h-40 animate-pulse" /></div>}>
      <CategoriesAdmin />
    </Suspense>
  );
}
