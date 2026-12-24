
"use client";

import { useEffect } from "react";

/** Generic modal dialog. Closes on backdrop click and Escape. */
export default function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) =>
        e.target === e.currentTarget && onClose()
      }
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

/** Yes/No confirmation built on Modal. */
export function ConfirmDialog({
  title,
  text,
  okLabel = "Delete",
  onConfirm,
  onClose,
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="muted" style={{ marginBottom: 22 }}>
        {text}
      </p>
      <div className="actions">
        <button className="btn btn-outline" onClick={onClose}>
          Cancel
        </button>
        <button
          className="btn btn-primary bg-danger hover:bg-danger"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          autoFocus
        >
          {okLabel}
        </button>
      </div>
    </Modal>
  );
}
