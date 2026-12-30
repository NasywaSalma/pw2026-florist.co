import Link from "next/link";

export default function ShopLayout({ children }) {
  return (
    <>
      {children}
      <div className="wrap mb-8">
        <Link className="link-arrow" href="/shop/delivery-areas">
          Browse delivery areas in Indonesia
        </Link>
      </div>
    </>
  );
}
