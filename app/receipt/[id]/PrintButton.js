"use client";

import { useRouter } from "next/navigation";

export default function PrintButton() {
  const router = useRouter();

  return (
    <div className="flex gap-3 mt-7 print:hidden">
      <button
        className="btn btn-primary"
        onClick={() => window.print()}
      >
        Save as PDF
      </button>

      <button
        className="btn btn-outline"
        onClick={() => router.push("/orders")}
      >
        Cancel
      </button>
    </div>
  );
}