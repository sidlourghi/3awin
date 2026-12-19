"use client";
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en"><body style={{ fontFamily: "system-ui", padding: 32 }}>
      <h1>Something went wrong / Une erreur est survenue / حدث خطأ</h1>
      <button onClick={reset} style={{ minHeight: 44, padding: "0 20px" }}>Try again</button>
    </body></html>
  );
}
