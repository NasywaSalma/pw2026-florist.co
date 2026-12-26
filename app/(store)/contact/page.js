
import Link from "next/link";
import Icon from "@/components/Icon";
import ContactForm from "./ContactForm";

export const metadata = { title: "Contact Our Studio" };

export default function ContactPage() {
  return (
    <div className="wrap">
      <div className="page-head">
        <div className="crumbs">
          <Link href="/">Home</Link>/<span>Contact Us</span>
        </div>
        <h1>Contact Our Studio</h1>
        <p className="lead">
          Reach out for custom event florals, corporate gifting, or questions about an
          active delivery. Our florists
          reply within two studio hours.
        </p>
      </div>

      <div className="contact">
        <ContactForm />
        <aside className="side">
          <div className="card card-pad studio">
            <h3>
              <Icon name="store" />
              San Francisco Studio
            </h3>
            <ul className="info-list">
              <li>
                <Icon name="pin" />
                742 Valencia St, San Francisco, CA 94110
              </li>
              <li>
                <Icon name="clock" />
                Monday – Saturday, 8:00 AM – 6:00 PM
              </li>
              <li>
                <Icon name="phone" />
                <a className="mono" href="tel:+14155550184">
                  (415) 555-0184
                </a>
              </li>
              <li>
                <Icon name="mail" />
                <a className="mono" href="mailto:hello@florist.co">
                  hello@florist.co
                </a>
              </li>
            </ul>
          </div>

          <div className="card card-pad card-muted faq">
            <h4>Same-Day Delivery Questions</h4>
            <p>
              Need an urgent afternoon courier or have an active order change? Call our
              studio desk directly before
              2:00 PM or track status in My Orders.
            </p>
            <Link className="link-arrow" href="/orders">
              Go to My Orders <Icon name="arrowRight" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
