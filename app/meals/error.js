"use client";

export default function Error({ retry }) {
  return (
    <main className="error">
      <h1>An error occurred!</h1>
      <p>Something went wrong on our side.</p>
      <button onClick={() => retry()}>Try again</button>
    </main>
  );
}
