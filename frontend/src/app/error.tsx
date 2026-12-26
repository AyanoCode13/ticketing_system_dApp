"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="page-shell">
      <div className="panel p-6" role="alert">
        <h1 className="font-display text-3xl">Something went wrong</h1>
        <p className="mt-3 text-venue-danger">
          {error.message || "The venue could not load this page."}
        </p>
        <button className="btn-gold mt-5" type="button" onClick={() => reset()}>
          Try again
        </button>
      </div>
    </main>
  );
}
