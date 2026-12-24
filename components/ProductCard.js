import Link from "next/link";
import Icon from "./Icon";
import Photo from "./Photo";
import { money } from "@/lib/format";

export default function ProductCard({ product }) {
  return (
    <Link className="product-card" href={`/product/${product.id}`}>
      <div className="thumb relative">
        <Photo
          src={product.img}
          alt={product.name}
          fill
          sizes="(max-width: 760px) 100vw, 320px"
          className="object-cover"
        />
      </div>
      <div className="body">
        <div className="title-row">
          <h3>{product.name}</h3>
          <span className="price">{money(product.price)}</span>
        </div>
        <p className="desc">{product.desc}</p>
        <div className="foot">
          <span>Select stems</span>
          <Icon name="arrowRight" />
        </div>
      </div>
    </Link>
  );
}

/** Grey placeholder grid shown while browser data loads */
export function ProductGridSkeleton({ count = 4, cols = "grid-4" }) {
  return (
    <div className={cols}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="product-card animate-pulse">
          <div className="thumb" />
          <div className="body">
            <div className="h-5 w-2/3 rounded bg-bg-alt" />
            <div className="mt-3 h-3 w-full rounded bg-bg-alt" />
            <div className="mt-2 mb-6 h-3 w-4/5 rounded bg-bg-alt" />
          </div>
        </div>
      ))}
    </div>
  );
}
