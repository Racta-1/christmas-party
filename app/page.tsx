import { Banner, Details } from "./components";

export default function Home() {
  return (
    <article className="card">
      <Banner subtitle="Food, family, friends and a secret gift exchange." />
      <Details />
      <p className="note">
        Open the personal invite link you were sent to RSVP and see who you&rsquo;re buying a gift for.
      </p>
    </article>
  );
}
