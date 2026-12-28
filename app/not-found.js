import Link from "next/link";

export const metadata = { title: "Page Not Found" };

export default function NotFound() {
  return (
    <main className="wrap py-20 text-center">
    <h1>Page Not Found</h1>
    <p className="muted my-5">This page has wilted or never bloomed.</p>
    <Link className="btn btn-primary" href="/">
    Back to Home
    </Link>
    </main>
  );
}
