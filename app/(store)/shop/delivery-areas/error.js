"use client";

import Link from "next/link";

export default function DeliveryAreasError({ retry }) {
  return (
    <div className="wrap py-10">
      <div className="empty" role="alert">
        <p>We couldn’t load delivery areas. Please try again.</p>
        <button className="btn btn-primary mt-4" onClick={() => retry()}>Try Again</button>
        <Link className="link-arrow ml-4" href="/shop">Back to Shop</Link>
      </div>
    </div>
  );
}
