import { redirect } from "next/navigation";

/* /admin → /admin/products */
export default function AdminIndex() {
  redirect("/admin/products");
}