import { headers } from "next/headers";
import { party, rsvpClosed, rsvpDeadline } from "@/lib/config";
import { isHost } from "@/lib/auth";
import { getDraw, listGuests } from "@/lib/party";
import { DatabaseNotConfigured, getStore } from "@/lib/store";
import { addGuests, deleteGuest, editGuestName, login, logout } from "./actions";
import { EditName } from "./EditName";
import { CopyLink } from "./CopyLink";

export const dynamic = "force-dynamic";

export default async function HostPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (!(await isHost())) {
    const { error } = await searchParams;
    return (
      <article className="card narrow">
        <h1 className="host-title">Host sign in</h1>
        {!process.env.HOST_PASSWORD && (
          <p className="status no">Set HOST_PASSWORD in your environment to enable the host page.</p>
        )}
        {error && <p className="status no">That password didn&rsquo;t work.</p>}
        <form action={login} className="stack">
          <input type="password" name="password" placeholder="Password" required autoFocus />
          <button className="btn yes">Sign in</button>
        </form>
      </article>
    );
  }

  try {
    getStore();
  } catch (e) {
    if (!(e instanceof DatabaseNotConfigured)) throw e;
    return (
      <article className="card narrow">
        <h1 className="host-title">Almost there!</h1>
        <p className="status no">
          The app can&rsquo;t find its database. In your Vercel project, open <strong>Storage</strong>, create or
          connect an <strong>Upstash for Redis</strong> database to this project, then <strong>redeploy</strong>.
        </p>
      </article>
    );
  }

  // Invite links always use the public site address. Vercel's per-deployment
  // addresses (christmas-party-abc123-...vercel.app) ask visitors to log in.
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const publicUrl = process.env.PUBLIC_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const origin = publicUrl
    ? (publicUrl.startsWith("http") ? publicUrl : `https://${publicUrl}`).replace(/\/$/, "")
    : `${proto}://${host}`;

  const guests = await listGuests();
  const draw = await getDraw();
  const closed = rsvpClosed();
  const yes = guests.filter((g) => g.rsvp === "yes").length;
  const no = guests.filter((g) => g.rsvp === "no").length;
  const waiting = guests.length - yes - no;
  const deadline = rsvpDeadline().toLocaleString("en-US", {
    timeZone: party.timeZone,
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <article className="card wide">
      <div className="host-head">
        <h1 className="host-title">{party.title}: guest list</h1>
        <form action={logout}>
          <button className="btn small">Sign out</button>
        </form>
      </div>

      <div className="stats">
        <div><strong>{yes}</strong> coming</div>
        <div><strong>{no}</strong> not coming</div>
        <div><strong>{waiting}</strong> no answer yet</div>
      </div>

      <p className="status">
        {!closed && <>RSVPs close and the secret draw runs automatically at {deadline} (Central).</>}
        {closed && draw && Object.keys(draw.pairs).length > 0 && (
          <>The secret draw is done. Each guest who said yes can see their match on their own link.</>
        )}
        {closed && draw && Object.keys(draw.pairs).length === 0 && (
          <>RSVPs are closed. Fewer than two guests said yes, so there was no draw.</>
        )}
      </p>

      {!closed && (
        <form action={addGuests} className="stack">
          <label htmlFor="names">Add guests (one name per line)</label>
          <textarea id="names" name="names" rows={3} placeholder={"Jane Doe\nJohn Smith"} required />
          <button className="btn yes">Add guests</button>
        </form>
      )}

      <table className="guests">
        <thead>
          <tr>
            <th>Guest</th>
            <th>RSVP</th>
            <th>Invite link</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {guests.length === 0 && (
            <tr>
              <td colSpan={4}>No guests yet. Add some above.</td>
            </tr>
          )}
          {guests.map((g) => (
            <tr key={g.token}>
              <td>
                <EditName name={g.name} action={editGuestName.bind(null, g.token)} />
              </td>
              <td>
                <span className={`pill ${g.rsvp ?? "waiting"}`}>
                  {g.rsvp === "yes" ? "Coming" : g.rsvp === "no" ? "Not coming" : "Waiting"}
                </span>
              </td>
              <td>
                <CopyLink url={`${origin}/invite/${g.token}`} />
              </td>
              <td>
                {!draw && (
                  <form action={deleteGuest.bind(null, g.token)}>
                    <button className="btn small ghost" aria-label={`Remove ${g.name}`}>
                      Remove
                    </button>
                  </form>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}
