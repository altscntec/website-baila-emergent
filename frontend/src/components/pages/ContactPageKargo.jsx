import { useEffect, useRef, useState } from "react";
import { KargoTickets } from "./KargoTickets";
import { trackFormSubmission } from "../../utils/tracking";
import { faqPageSchema } from "../../utils/helpers";
import "../../styles/kargo.css";

// Contact + FAQ (Kargo v2). Scrolling sub-page: intro copy, the contact form
// (same FormSubmit inbox the live community form uses) and the FAQ accordion.

const SUBJECTS = ["Booking", "Collaboration", "Press", "Tickets", "Other"];

const FAQ = [
  ["What is Baila Dembow?", "One of the leading Latin party series in the Netherlands: reggaeton, dembow and Latin Caribbean hits, from club takeovers to the XL editions at IJLAND and the annual Latin Halloween in Amsterdam."],
  ["Where do the parties happen?", "Amsterdam, Rotterdam, Den Haag, Groningen, Leiden, Eindhoven and beyond. The Agenda page has the next dates."],
  ["How much are tickets?", "Tickets start low for early birds and climb in tiers as the date comes closer. Booking early always gets the lowest price. Tickets are sold via Weeztix."],
  ["Are tickets refundable?", "No, except when an event is cancelled or postponed. You can resell on TicketSwap or pass your ticket on privately."],
  ["Minimum age and ID?", "18 unless stated otherwise for a specific event. ID is mandatory: no ID, no entry."],
  ["Door policy?", "No hats unless the venue says otherwise, no tracksuits or trainers, and no bags for men on the dancefloor."],
  ["House rules?", "Respect everyone, whatever their sexual preference, ethnicity or gender. Leave quietly and keep the neighbourhood clean. Intolerance, sexism, violence and racism are not tolerated. No outside food, drinks, weapons or hard drugs."],
  ["Can I take photos and videos?", "Yes. By entering a Baila Dembow event you agree that the organiser can use photos and videos taken there for marketing."],
  ["What are the Live Tribute Shows?", "Special nights where live musicians pay tribute to Latin legends like Juan Luis Guerra and the salsa and merengue greats. After the live set the resident DJs take over until sunrise."],
  ["What is dembow?", "A high-energy genre from the Dominican Republic built on a fast, repetitive riddim. El Alfa and Rochy RD made it a global sound; it sits at the heart of every Baila Dembow party next to reggaeton."],
];

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const ContactPageKargo = ({ events = [] }) => {
  const rootRef = useRef(null);
  const [form, setForm] = useState({ name: "", email: "", subject: "Booking", message: "" });
  const [msg, setMsg] = useState("");
  const [sending, setSending] = useState(false);

  // ----- clock -----
  useEffect(() => {
    const clock = rootRef.current?.querySelector("#clock");
    if (!clock) return;
    const fmt = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Europe/Amsterdam" });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  // ----- FAQPage structured data, built from the FAQ actually rendered below
  // (the redesign moved the FAQ here from the homepage). Every question/answer
  // in the schema matches the page word for word; kept in a #id block so the
  // sitewide SEO manager leaves it alone. -----
  useEffect(() => {
    document.querySelector("#contact-faq-jsonld")?.remove();
    const s = document.createElement("script");
    s.id = "contact-faq-jsonld";
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(faqPageSchema(FAQ));
    document.head.appendChild(s);
    return () => { document.querySelector("#contact-faq-jsonld")?.remove(); };
  }, []);

  // ----- hide the mid-height nav while reading (body.scrolled on scroll) -----
  useEffect(() => {
    const sc = rootRef.current?.querySelector(".page.scroll");
    if (!sc) return;
    const onScroll = () => document.body.classList.toggle("scrolled", sc.scrollTop > 140);
    sc.addEventListener("scroll", onScroll, { passive: true });
    return () => { sc.removeEventListener("scroll", onScroll); document.body.classList.remove("scrolled"); };
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const d = form;
    if (!d.name.trim() || !EMAIL_RE.test(d.email) || !d.message.trim()) {
      setMsg("Please fill in your name, a valid email and a message.");
      return;
    }
    setSending(true);
    setMsg("Sending…");
    try {
      const r = await fetch("https://formsubmit.co/ajax/altscantec@gmail.com", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: d.name,
          email: d.email,
          subject: d.subject,
          message: d.message,
          _subject: "Website contact — " + d.subject + " — " + d.name,
          _template: "table",
          _captcha: "false",
        }),
      });
      const out = await r.json().catch(() => ({}));
      if (r.ok && String(out.success) === "true") {
        setMsg("Sent. We reply within a few days.");
        setForm({ name: "", email: "", subject: "Booking", message: "" });
        trackFormSubmission({ email: d.email, name: d.name });
      } else {
        throw new Error(out.message || "send failed");
      }
    } catch {
      setMsg("Could not send. Email us at ask@housedecoded.com instead.");
    }
    setSending(false);
  };

  return (
    <div ref={rootRef}>
      <KargoTickets events={events} />

      {/* mid-height nav (Contact active) */}
      <nav className="nav">
        <a className="n1" href="/archive">Archive<small id="clock">--:-- --</small></a>
        <a className="n2" href="/events">Upcoming events</a>
        <div className="brand">
          <a className="logo" href="/" aria-label="Baila Dembow">
            <img src="/kargo/logo-white.png" alt="Baila Dembow" />
            <span className="sh" aria-hidden="true" />
          </a>
          <div className="gw"><span>Reggaeton</span><i /><span>Dembow</span><i /><span>Latin hits</span></div>
        </div>
        <a className="n4" href="/experiences">Experiences</a>
        <a className="n5 active" href="/contact" aria-current="page">Contact<small>Perreo para el mundo</small></a>
      </nav>

      <main className="page scroll">
        <div className="tex"><img src="/kargo/tex-club.webp" alt="" /></div>

        <h1 className="pttl">Contact &amp; FAQ</h1>

        <section className="copy">
          <b>About us</b>
          Baila Dembow is the biggest Latin party series in the Netherlands. Since 2018 we bring reggaeton, dembow and Latin Caribbean hits to Amsterdam, Rotterdam, Den Haag, Groningen, Leiden and Eindhoven. Perreo para el mundo.<br /><br />
          <a href="https://www.instagram.com/baila.dembow/" target="_blank" rel="noopener">Instagram</a> &nbsp;·&nbsp; <a href="https://www.tiktok.com/@baila.dembow" target="_blank" rel="noopener">TikTok</a> &nbsp;·&nbsp; <a href="https://www.youtube.com/@baila.dembow" target="_blank" rel="noopener">YouTube</a> &nbsp;·&nbsp; <a href="https://www.facebook.com/baila.dembow" target="_blank" rel="noopener">Facebook</a><br /><br />
          <a href="mailto:ask@housedecoded.com">ask@housedecoded.com</a>
        </section>

        <form className="cf" onSubmit={onSubmit} noValidate>
          <b>Write to us</b>
          <label htmlFor="cf-name">Name</label>
          <input id="cf-name" name="name" type="text" autoComplete="name" value={form.name} onChange={set("name")} required />
          <label htmlFor="cf-email">Email</label>
          <input id="cf-email" name="email" type="email" autoComplete="email" value={form.email} onChange={set("email")} required />
          <label htmlFor="cf-subject">Subject</label>
          <select id="cf-subject" name="subject" value={form.subject} onChange={set("subject")}>
            {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <label htmlFor="cf-msg">Message</label>
          <textarea id="cf-msg" name="message" value={form.message} onChange={set("message")} required />
          <button type="submit" disabled={sending}>Send<i /></button>
          <div className="msg" aria-live="polite">{msg}</div>
        </form>

        <section className="faq">
          <b>FAQ</b>
          {FAQ.map(([q, a]) => (
            <details key={q}><summary>{q}</summary><p>{a}</p></details>
          ))}
        </section>
      </main>

      <div className="corner">Amsterdam · <b id="year">{new Date().getFullYear()}</b></div>
      <nav className="legal">
        <a href="/about">About</a><a href="/press">Press</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a>
      </nav>
      <a className="owner" href="https://housedecoded.com" target="_blank" rel="noopener">Owned by <b>House Decoded</b></a>
    </div>
  );
};

export default ContactPageKargo;
