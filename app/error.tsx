"use client";

import { Banner } from "./components";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <article className="card">
      <Banner />
      <p className="note">Something went wrong loading this page. Please try again in a moment.</p>
      <div className="buttons">
        <button className="btn yes" onClick={() => reset()}>
          Try again
        </button>
      </div>
    </article>
  );
}
