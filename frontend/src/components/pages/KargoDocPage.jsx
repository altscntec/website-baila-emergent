import { useEffect, useRef } from "react";
import { KargoTickets } from "./KargoTickets";
import "../../styles/kargo.css";

// Shared chrome for the Kargo "doc" scroll pages (About, Press, Privacy, Terms).
// Renders the nav + tickets pill + legal/owner footer and a scrolling article;
// page-specific content is passed as children (expected to be .doc markup).
// App sets body[data-page="doc"], which drives the doc nav + typography.

export const KargoDocPage = ({ events = [], corner, tex = "/kargo/tex-club.webp", children }) => {
  const rootRef = useRef(null);

  // Amsterdam clock in the nav.
  useEffect(() => {
    const clock = rootRef.current?.querySelector("#clock");
    if (!clock) return;
    const fmt = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Europe/Amsterdam" });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  // Hide the mid-height nav while reading (body.scrolled past 140px).
  useEffect(() => {
    const sc = rootRef.current?.querySelector(".page.scroll");
    if (!sc) return;
    const onScroll = () => document.body.classList.toggle("scrolled", sc.scrollTop > 140);
    sc.addEventListener("scroll", onScroll, { passive: true });
    return () => { sc.removeEventListener("scroll", onScroll); document.body.classList.remove("scrolled"); };
  }, []);

  return (
    <div ref={rootRef}>
      <KargoTickets events={events} />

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
        <a className="n5" href="/contact">Contact<small>Perreo para el mundo</small></a>
      </nav>

      <main className="page scroll">
        <div className="tex"><img src={tex} alt="" /></div>
        <article className="doc">{children}</article>
      </main>

      <div className="corner">{corner}</div>
      <nav className="legal">
        <a href="/about">About</a><a href="/press">Press</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a>
      </nav>
      <a className="owner" href="https://housedecoded.com" target="_blank" rel="noopener">Owned by <b>House Decoded</b></a>
    </div>
  );
};

export default KargoDocPage;
