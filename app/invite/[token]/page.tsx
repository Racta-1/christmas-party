import { notFound } from "next/navigation";
import { party, rsvpClosed } from "@/lib/config";
import { getGuest, getMatch } from "@/lib/party";
import { Banner, Details } from "../../components";
import { respond } from "./actions";

export const dynamic = "force-dynamic";

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const guest = await getGuest(token);
  if (!guest) notFound();

  const closed = rsvpClosed();
  const match = closed && guest.rsvp === "yes" ? await getMatch(token) : null;
  const firstName = guest.name.split(" ")[0];

  return (
    <article className="card">
      <Banner subtitle={`Merry Christmas, ${guest.name}!`} />
      <Details />

      {!closed && (
        <section className="rsvp">
          <h2>Will you be there?</h2>
          {guest.rsvp === "yes" && (
            <p className="status yes">
              You&rsquo;re coming! On December 20 you&rsquo;ll find out here who you&rsquo;re buying a gift for.
            </p>
          )}
          {guest.rsvp === "no" && (
            <p className="status no">We&rsquo;ll miss you. You can change your answer until {party.rsvpBy}.</p>
          )}
          <div className="buttons">
            <form action={respond.bind(null, token, "yes")}>
              <button className={`btn yes ${guest.rsvp === "yes" ? "chosen" : ""}`}>
                Yes, I&rsquo;ll be there
              </button>
            </form>
            <form action={respond.bind(null, token, "no")}>
              <button className={`btn no ${guest.rsvp === "no" ? "chosen" : ""}`}>
                Sorry, I can&rsquo;t make it
              </button>
            </form>
          </div>
        </section>
      )}

      {closed && match && (
        <section className="reveal">
          <p className="eyebrow">Your secret gift match</p>
          <p className="match">🎁 {match.name}</p>
          <p>
            Shh, {firstName}, keep it a secret! Bring a gift for {match.name.split(" ")[0]} worth up to{" "}
            {party.giftLimit}.
          </p>
        </section>
      )}

      {closed && guest.rsvp === "yes" && !match && (
        <p className="status">
          RSVPs are closed, but there weren&rsquo;t enough guests for a gift draw. See you at the party!
        </p>
      )}

      {closed && guest.rsvp === "no" && (
        <p className="status no">RSVPs are closed. We&rsquo;ll miss you this year!</p>
      )}

      {closed && guest.rsvp === null && (
        <p className="status no">RSVPs closed on {party.rsvpBy}. Please reach out to the host directly.</p>
      )}
    </article>
  );
}
