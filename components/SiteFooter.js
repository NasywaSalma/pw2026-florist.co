import Link from "next/link";
import Icon from "./Icon";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
    <div className="wrap">
    <div className="cols">
    <div>
    <Link className="brand" href="/">
    <Icon name="logo" />
    florist.co
    </Link>
    <span>
    Botanical studio crafting seasonal arrangements in San Francisco.
    </span>
    </div>

    <div>
    <h4>Shop</h4>
    <Link href="/shop">All Arrangements</Link>
    <Link href="/shop?cat=seasonal">Signature Bouquets</Link>
    </div>

    <div>
    <h4>About & Account</h4>
    <Link href="/about">Our Story</Link>
    <Link href="/orders">My Orders</Link>
    <Link href="/cart">Shopping Cart</Link>
    </div>

    <div>
    <h4>Studio Hours</h4>
    <span>Mon–Sat, 8:00 AM – 6:00 PM</span>
    <Link href="/contact">Contact Us</Link>
    <a className="mono" href="mailto:hello@florist.co">
    hello@florist.co
    </a>

    <Link href="/login" className="studio-access">
    Studio Access
    </Link>
    </div>
    </div>

    <div className="strip">
    <div className="item">
    <Icon name="pin" />
    <div>
    <b>florist.co San Francisco Studio</b>
    <br />
    742 Valencia St, Mission District, San Francisco, CA 94110
    </div>
    </div>

    <div className="group">
    <span className="item">
    <Icon name="phone" />
    <span className="mono">(415) 555-0184</span>
    </span>
    <span className="item">
    <Icon name="mail" />
    <span className="mono">hello@florist.co</span>
    </span>
    <span className="item">
    <Icon name="clock" />
    Mon–Sat, 8:00 AM – 6:00 PM
    </span>
    </div>
    </div>
    </div>
    </footer>
  );
}
