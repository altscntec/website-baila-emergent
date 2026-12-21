import { KargoDocPage } from "./KargoDocPage";

// City SEO landing pages (Kargo v2). Dark doc layout ported from the redesign;
// the "Upcoming events" grid is driven by the real EVENTS filtered by city.

const fmtDate = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const slugOf = (e) => e.customSlug || e.id;
const shortVenue = (venue) => (venue || "").split(",")[0].trim();
const titleOf = (e) => (e.title || "").split("//")[0].trim();

const CityEvents = ({ heading, events }) =>
  events.length > 0 && (
    <>
      <h2>{heading}</h2>
      <div className="evs">
        {events.map((e) => (
          <a className="evc" key={e.id} href={`/events/${slugOf(e)}`}>
            {e.image_url && <img src={e.image_url} alt="" loading="lazy" />}
            <span>
              <em>{titleOf(e)}</em>
              <small>{fmtDate.format(new Date(e.date + "T12:00:00"))} · {shortVenue(e.venue)}</small>
            </span>
          </a>
        ))}
      </div>
    </>
  );

export const LatinEventAmsterdamPage = ({ events = [] }) => {
  const amsterdamEvents = events.filter((e) => e.city === "Amsterdam");
  return (
    <KargoDocPage events={events} corner={<>Amsterdam · <b>NL</b></>} tex="/kargo/tex-xl.webp">
      <span className="kick">Latin event in Amsterdam</span>
      <h1>A leading Latin party <i>in Amsterdam</i></h1>
      <p className="lead">Experience Latin nightlife in Amsterdam with Baila Dembow, one of the Netherlands’ leading reggaeton and dembow party brands.</p>

      <h2>A leading Latin party in Amsterdam</h2>
      <p>Baila Dembow brings the authentic sounds of Latin music to Amsterdam’s most iconic venues. Our events feature the hottest reggaeton hits, pure dembow energy and the vibrant atmosphere of a true Latin party.</p>

      <h2>Why choose Baila Dembow Amsterdam?</h2>
      <ul>
        <li><strong>Authentic Latin music</strong> Non-stop reggaeton, dembow and Latin urban beats</li>
        <li><strong>World-class production</strong> CO2 cannons, confetti, professional lighting and sound</li>
        <li><strong>Premium venues</strong> IJLAND, Supperclub and other top Amsterdam locations</li>
        <li><strong>Passionate community</strong> 25,000+ Latin music fans in the Netherlands</li>
      </ul>

      <CityEvents heading="Upcoming Amsterdam events" events={amsterdamEvents} />

      <div className="ctab">
        <h2>Ready for your next Latin event in Amsterdam?</h2>
        <a className="pill" href="/events">View all events<i /></a>
      </div>
      <p className="xlink"><a href="/latin-event-rotterdam">Latin event in Rotterdam →</a></p>
    </KargoDocPage>
  );
};

export const LatinEventRotterdamPage = ({ events = [] }) => {
  const rotterdamEvents = events.filter((e) => e.city === "Rotterdam");
  return (
    <KargoDocPage events={events} corner={<>Rotterdam · <b>NL</b></>} tex="/kargo/tex-club.webp">
      <span className="kick">Latin event in Rotterdam</span>
      <h1>A leading <i>Latin party</i> in Rotterdam</h1>
      <p className="lead">Rotterdam’s Latin nights are here. Join Baila Dembow for unforgettable reggaeton and dembow nights.</p>

      <h2>A leading Latin party in Rotterdam</h2>
      <p>Baila Dembow has expanded to Rotterdam, bringing the same energy and passion that made us one of Amsterdam’s leading Latin events.</p>

      <h2>What makes our Rotterdam events special?</h2>
      <ul>
        <li><strong>Pure Latin energy</strong> Hours of non-stop reggaeton and dembow</li>
        <li><strong>Top-tier production</strong> Professional sound, lighting and special effects</li>
        <li><strong>Club Reverse and Maassilo</strong> Rotterdam’s leading nightlife venues</li>
        <li><strong>Affordable tickets</strong> Latin party experience from just €10</li>
      </ul>
      {/* Wording approved by Hari (Developer Brief, Oct 2026, section D) */}
      <p>Our Rotterdam nights bring the full Baila Dembow sound to the city: reggaeton, dembow, salsa, bachata and Latin Caribbean hits from the first song to the last. When no Rotterdam date is on sale, the next one is announced first in our WhatsApp community and on Instagram at @baila.dembow. In the meantime, check the events page for upcoming parties in Amsterdam and Leiden.</p>

      <CityEvents heading="Upcoming Rotterdam events" events={rotterdamEvents} />

      <div className="ctab">
        <h2>Experience a Latin night in Rotterdam</h2>
        <a className="pill" href="/events">Get tickets<i /></a>
      </div>
      <p className="xlink"><a href="/latin-event-amsterdam">Latin event in Amsterdam →</a></p>
    </KargoDocPage>
  );
};
