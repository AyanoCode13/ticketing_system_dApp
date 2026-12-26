import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page-shell">
      <div className="panel p-6">
        <h1 className="font-display text-3xl">Page not found</h1>
        <p className="mt-3 status-copy">
          That event or page is not on the bill. Return to the catalog to pick another show.
        </p>
        <Link href="/" className="btn-gold mt-5">
          Back to catalog
        </Link>
      </div>
    </main>
  );
}
