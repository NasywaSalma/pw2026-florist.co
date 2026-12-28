"use client";

export default function ErrorPage({ retry }) {
  return (
    <main className="wrap py-20 text-center">
    <h1>Something Went Wrong</h1>
    <p className="muted my-5">Please try again in a moment.</p>
    <button className="btn btn-primary" onClick={() => retry()}>
    Try Again
    </button>
    </main>
  );
}
