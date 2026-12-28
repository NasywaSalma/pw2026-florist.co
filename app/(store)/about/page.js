import Link from "next/link";
import Icon from "@/components/Icon";

export const metadata = {
  title: "Our Story",
  description:
  "Discover the story, philosophy, and craftsmanship behind florist.co.",
};

export default function AboutPage() {
  return (
    <div className="wrap">
    <section className="page-head">

    <h1>Every Bloom Tells a Story.</h1>
    <p className="lead">
    We believe flowers are more than beautiful arrangements.
    They are meaningful gestures, thoughtful gifts, and memories
    made to last.
    </p>
    </section>

    <section className="about-story">
    <div className="card card-pad">

    <span className="eyebrow">OUR STORY</span>
    <h2>Flowers with Meaning, Made with Heart.</h2>
    <p>
    florist.co was created from a simple love for flowers
    and the stories they tell. We bring together seasonal
    blooms, thoughtful design, and careful craftsmanship
    to create arrangements for life&apos;s meaningful moments.
    </p>
    <p>
    From everyday gestures to special celebrations,
    every bouquet is prepared with attention to detail
    and a personal touch.
    </p>
    </div>
    </section>

    <section className="about-values">
    <div className="page-head">
    <span className="eyebrow">WHAT WE BELIEVE</span>
    <h2>Our Philosophy</h2>
    </div>

    <div className="feature-grid">
    <article className="card card-pad feature">
    <Icon name="flower" />
    <h3>Thoughtful Selection</h3>
    <p>
    We carefully select seasonal flowers to create
    arrangements that feel fresh and meaningful.
    </p>
    </article>

    <article className="card card-pad feature">
    <Icon name="heart" />
    <h3>Made with Care</h3>
    <p>
    Every arrangement is crafted with attention,
    creativity, and appreciation for every detail.
    </p>
    </article>

    <article className="card card-pad feature">
    <Icon name="gift" />
    <h3>Meaningful Moments</h3>
    <p>
    We believe flowers make ordinary days special
    and important moments unforgettable.
    </p>
    </article>
    </div>

    </section>

    <section className="about-promise card card-pad">
    <span className="eyebrow">OUR PROMISE</span>
    <h2>A Little Beauty in Every Moment.</h2>
    <p>
    Whether you are celebrating, expressing gratitude,
    or simply making someone&apos;s day brighter, florist.co
    is here to help you tell your story through flowers.
    </p>
    <Link href="/shop" className="btn btn-primary">
    Explore Our Collection
    <Icon name="arrowRight" />
    </Link>
    </section>
    </div>
  );
}
