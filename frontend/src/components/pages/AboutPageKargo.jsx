import { KargoDocPage } from "./KargoDocPage";

// About (Kargo v2). Ported 1:1 from the redesign's about page.

const CITIES = [
  ["Amsterdam", "Home of the movement", "amsterdam"],
  ["Rotterdam", "Raw energy, Latin style", "rotterdam"],
  ["Utrecht", "The city that keeps asking for more", "utrecht"],
  ["Tilburg", "The south’s Latin heartbeat", "tilburg"],
  ["London", "Baila Dembow goes international", "london"],
];

const FAQ = [
  ["What kind of music plays at Baila Dembow events?", "Every night features a curated mix of reggaeton, dembow, Latin urban hits, bachata, salsa and merengue."],
  ["Where does Baila Dembow host events?", "A multi-city circuit across Amsterdam, Rotterdam, Den Haag, Groningen, Eindhoven, Leiden, Utrecht, Tilburg and London."],
  ["Do Baila Dembow events sell out?", "Yes, consistently. Venue capacities run between 450 and 700 people, and demand regularly exceeds availability."],
  ["What makes Baila Dembow different from other Latin nights?", "Production quality and cultural authenticity. CO2 cannons, confetti, immersive lighting and headline DJ line-ups."],
  ["How do I buy tickets for the next event?", "Through the Upcoming events page, sold via Weeztix. Resale via TicketSwap."],
];

export const AboutPageKargo = ({ events = [] }) => (
  <KargoDocPage events={events} corner={<>About · <b>since 2018</b></>}>
    <span className="kick">About us</span>
    <h1>Where Latin culture <i>comes alive</i></h1>
    <p className="lead">There’s a moment, right when the bass drops, the CO2 cannon fires and confetti rains down on a 600-person dance floor, when you realise this isn’t just a party. <strong>This is a movement.</strong></p>
    <p>Baila Dembow is one of the leading Latin events in Amsterdam and the Netherlands, delivering sold-out nights of reggaeton, dembow, Latin urban hits, salsa, bachata and merengue that have turned first-timers into loyal regulars and transformed ordinary venues into pulsating Latin spaces.</p>
    <p>Born from a deep love of Latin-Caribbean culture and built by <strong>House Decoded Events</strong>, Baila Dembow has grown from a local Amsterdam staple into a multi-city circuit spanning Rotterdam, Utrecht, Tilburg and London.</p>
    <p>If you’ve been searching for a Latin party in the Netherlands that actually delivers on its promise, you’ve found it.</p>

    {CITIES.map(([name, tag, slug]) => (
      <div className="city" key={slug}>
        <h3>{name} <i>{tag}</i></h3>
        <div className="gal">
          {[1, 2, 3].map((k) => (
            <img key={k} src={`/kargo/city/${slug}${k}.webp`} alt={`Baila Dembow ${name} ${k}`} loading="lazy" />
          ))}
        </div>
      </div>
    ))}

    <h2>Frequently asked questions</h2>
    <div className="faq">
      {FAQ.map(([q, a]) => (
        <details key={q}><summary>{q}</summary><p>{a}</p></details>
      ))}
    </div>

    <div className="ctab">
      <h2>Secure your spot before it’s gone</h2>
      <a className="pill" href="/events">See upcoming events<i /></a>
    </div>

    <h2>Work with us</h2>
    <p>For bookings, partnerships, venue collaborations and press, reach out to the Baila Dembow team via the <a href="/contact">contact page</a> or <a href="mailto:ask@housedecoded.com">ask@housedecoded.com</a>.</p>
  </KargoDocPage>
);

export default AboutPageKargo;
