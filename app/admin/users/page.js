
import { Suspense } from "react";
import UsersManagement from "./UsersManagement";

export const metadata = { title: "Users" };

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<div className="card h-72 animate-pulse" />}>
      <UsersManagement />
    </Suspense>
  );
}
