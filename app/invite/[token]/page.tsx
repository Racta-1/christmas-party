import { notFound } from "next/navigation";
import { party, rsvpClosed } from "@/lib/config";
import { getGuest, getMatch } from "@/lib/party";
import { Banner, Details } from "../../components";
import { respond } from "./actions";
import { SubmitButton } from "./SubmitButton";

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

      {!closed && guest.rsvp === "yes" && (
        <section className="confirmed yes">
          <p className="big-check" aria-hidden="true">🎄</p>
          <h2>You&rsquo;re coming!</h2>
          <p className="lead">Your RSVP is saved. We can&rsquo;t wait to see you, {firstName}!</p>
        </section>
      )}

      {!closed && guest.rsvp === "yes" && (
        <section className="next-step">
          <h3>🎁 Come back for your secret gift match</h3>
          <p>
            On <strong>{party.revealOn}</strong>, open this same link again to find out who you&rsquo;re buying a
            gift for.
          </p>
          <p className="hint">Bookmark this page or keep the message your invite came in.</p>
          <a className="btn gold" href={`/invite/${token}/reminder.ics`}>
            📅 Add a reminder to my calendar
          </a>
        </section>
      )}

      {!closed && guest.rsvp === "no" && (
        <section className="confirmed no">
          <h2>We&rsquo;ll miss you!</h2>
          <p className="lead">Thanks for letting us know. If your plans change, you can still say yes until {party.rsvpBy}.</p>
        </section>
      )}

      {!closed && (
        <section className="rsvp">
          {guest.rsvp === null ? <h2>Will you be there?</h2> : <p className="change">Changed your mind?</p>}
          <div className="buttons">
            {guest.rsvp !== "yes" && (
              <form action={respond.bind(null, token, "yes")}>
                <SubmitButton className="btn yes">Yes, I&rsquo;ll be there</SubmitButton>
              </form>
            )}
            {guest.rsvp !== "no" && (
              <form action={respond.bind(null, token, "no")}>
                <SubmitButton className="btn no">Sorry, I can&rsquo;t make it</SubmitButton>
              </form>
            )}
          </div>
          {guest.rsvp === null && <p className="hint center">Please answer by {party.rsvpBy}.</p>}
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
