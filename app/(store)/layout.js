import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";

/* Layout for all storefront pages: header on top, footer at the bottom */
export default function StoreLayout({ children }) {
  return (

    <>
    <SiteHeader />
    <main className="flex-1">{children}</main>
    <SiteFooter />
    </>
  );
}
