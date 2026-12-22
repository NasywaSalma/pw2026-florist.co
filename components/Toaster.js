"use client";

import { useToasts } from "@/lib/toast";
import Icon from "./Icon";

export default function Toaster() {
  const toasts = useToasts();
  if (!toasts.length) return null;
  return (
    <div className="toast-wrap" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          <Icon name="check" />
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
