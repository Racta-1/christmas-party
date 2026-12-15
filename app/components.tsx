import { party } from "@/lib/config";

export function Banner({ subtitle }: { subtitle?: string }) {
  return (
    <header className="banner">
      <div className="ornaments" aria-hidden="true">
        <span className="ornament red" />
        <span className="ornament gold" />
        <span className="ornament green" />
      </div>
      <p className="eyebrow">You&rsquo;re invited to a</p>
      <h1>{party.title}</h1>
      {subtitle && <p className="subtitle">{subtitle}</p>}
    </header>
  );
}

export function Details() {
  return (
    <dl className="details">
      <div>
        <dt>When</dt>
        <dd>
          {party.date}
          <br />
          {party.time}
        </dd>
      </div>
      <div>
        <dt>Where</dt>
        <dd>{party.address}</dd>
      </div>
      <div>
        <dt>RSVP by</dt>
        <dd>{party.rsvpBy}</dd>
      </div>
      <div>
        <dt>Gift exchange</dt>
        <dd>Up to {party.giftLimit}</dd>
      </div>
    </dl>
  );
}
