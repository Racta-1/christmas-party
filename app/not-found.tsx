import { Banner } from "./components";

export default function NotFound() {
  return (
    <article className="card">
      <Banner />
      <p className="note">We couldn&rsquo;t find that invite. Please check the link you were sent.</p>
    </article>
  );
}
