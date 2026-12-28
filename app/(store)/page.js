import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { Suspense } from "react";
import Icon from "../../components/Icon";
import { ProductGridSkeleton } from "../../components/ProductCard";
import CuratedArrangements from "./CuratedArrangements";
import { getProducts } from "@/lib/services/product.service";
import { getCategories } from "@/lib/services/category.service";

const FEATURES = [
  {
    icon: "leaf",
    title: "Fresh Flower Selection",
    text: "Discover beautiful flowers carefully selected for meaningful moments.",
  },
  {
    icon: "card",
    title: "Thoughtfully Arranged",
    text: "Every bouquet is arranged with attention to detail, beauty, and care.",
  },
  {
    icon: "truck",
    title: "Delivered with Love",
    text: "Make someone's day special with a beautiful floral surprise.",
  },

];

const CATEGORIES = [
  { name: "Birthday", description: "Celebrate beautiful moments.", icon: "gift" },
  { name: "Anniversary", description: "Flowers for lasting love.", icon: "heart" },
  { name: "Wedding", description: "Elegant blooms for your special day.", icon: "flower" },
  { name: "Just Because", description: "A little happiness, anytime.", icon: "sparkles" },
];

async function FeaturedProducts() {
  await connection(); // baca database saat halaman dibuka, bukan saat build
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories(),

  ]);

  return <CuratedArrangements products={products} categories={categories} />;
}

export default function HomePage() {
  return (
    <>
    {/* Hero Section */}
    <section className="hero">
    <div className="wrap grid">
    <div className="hero-content">
    <span className="badge">
    A Little Beauty in Every Bloom
    </span>

    <h1>
    Every Bloom,
    <br />
    <em>Tells a Story.</em>
    </h1>

    <p>
    Discover thoughtfully arranged flowers made to celebrate
    meaningful moments, express love, and bring a little beauty
    into everyday life.
    </p>

    <div className="actions">
    <Link
    className="btn btn-primary"
    href="/shop"
    >
    Explore Collection
    </Link>

    <Link
    className="btn btn-outline"
    href="/contact"
    >
    Get in Touch
    </Link>
    </div>
    </div>

    <div className="hero-img relative">
    <Image
    src="/img/hero.jpg"

    alt="Elegant pink flower bouquet arranged beautifully"
    fill
    priority
    sizes="(max-width: 760px) 100vw, 480px"
    className="object-cover"
    />
    </div>
    </div>
    </section>

    {/* Flower Categories */}
    <section className="section section-alt">
    <div className="wrap">
    <div className="section-head">
    <div>
    <span className="badge">Find Your Perfect Blooms</span>
    <h2>Flowers for Every Moment</h2>
    <p>
    Whatever the occasion, there is always a flower
    that says it beautifully.
    </p>
    </div>
    </div>

    <div className="grid-3">
    {CATEGORIES.map((category) => (
      <Link
      href="/shop"
      key={category.name}
      className="card feature category-card"
      >
      <Icon name={category.icon} />
      <h3>{category.name}</h3>
      <p>{category.description}</p>
      <span className="category-link">
      Explore Collection →
      </span>
      </Link>
    ))}
    </div>
    </div>
    </section>

{/* Featured Products */}
<section className="section" id="arrangements">
<div className="wrap">
<Suspense
fallback={
  <>
  <div className="section-head">
  <div>
  <span className="badge">
  Handpicked for You
  </span>
  <h2>Our Flower Collection</h2>
  <p>
  Discover beautiful arrangements for
  every special occasion.
  </p>
  </div>
  </div>

  <ProductGridSkeleton />
  </>
}
>
<FeaturedProducts />
</Suspense>

<div className="collection-action">
<Link
href="/shop"
className="btn btn-outline"
>
View All Flowers
</Link>
</div>
</div>
</section>

{/* Brand Features */}
    <section className="section section-alt">
    <div className="wrap">
    <div className="section-head">
    <div>
    <span className="badge">
    The florist.co Experience
    </span>
    <h2>More Than Just Flowers</h2>

    <p>
    We believe every flower carries a feeling
    worth sharing.
    </p>
    </div>
    </div>

    <div className="wrap grid-3">
    {FEATURES.map((feature) => (
      <div
      key={feature.title}
      className="card feature"
      >
      <Icon name={feature.icon} />
      <h3>{feature.title}</h3>
      <p>{feature.text}</p>
      </div>
    ))}
    </div>
    </div>
    </section>

    {/* Brand Story */}
    <section className="section">
    <div className="wrap visit">
    <div className="hero-img relative">
    <Image
    src="/img/hero.jpg"
    alt="Beautiful floral arrangement from florist.co"
    fill
    sizes="(max-width: 760px) 100vw, 480px"
    className="object-cover"
    />
    </div>

    <div className="card card-pad info">
    <span className="badge">
    Our Story
    </span>

    <h2>Made with Love, Shared with Meaning.</h2>

    <p className="lead">
    At florist.co, we believe flowers are more than
    beautiful arrangements. They are a way to express
    feelings, celebrate memories, and make ordinary
    moments unforgettable.
    </p>

    <div className="actions">
    <Link
    href="/about"

    className="btn btn-primary"
    >
    Discover Our Story
    </Link>

    <Link
    href="/shop"
    className="btn btn-outline"
    >
    Shop Flowers
    </Link>
    </div>
    </div>
    </div>
    </section>
    </>
  );
}
