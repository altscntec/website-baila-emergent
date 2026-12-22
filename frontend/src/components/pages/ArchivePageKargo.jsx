import { useEffect, useRef, useState } from "react";
import { KargoTickets } from "./KargoTickets";
import "../../styles/kargo.css";

// Archive (Kargo v2). A draggable / auto-scrolling 3D rail of past nights:
// photo albums (link to /moments) and aftermovies (open in a YouTube lightbox).
// Curated, static content — ported 1:1 from the redesign's archive.

const BLOB = "https://ieg0wwosjnjoaw8k.public.blob.vercel-storage.com/moments";
// An actual frame grabbed from the middle of the video (hq2.jpg), not the
// creator's designed cover thumbnail (hqdefault.jpg).
const yt = (id) => `https://i.ytimg.com/vi/${id}/hq2.jpg`;

// pre/em -> the em half renders in italic serif, matching the agenda titles.
const ARCHIVE = [
  { kind: "photo", cat: "club", album: "https://bailadembow.com/moments/OJabZzd_D_aTH506", shots: [`${BLOB}/2026-11-28_amsterdam_supperclub/web/0004.jpg`, `${BLOB}/2026-11-28_amsterdam_supperclub/web/0016.jpg`, `${BLOB}/2026-11-28_amsterdam_supperclub/web/0003.jpg`], cap: "Photos · 113", date: "28 Nov 2026", pre: "Supper ", em: "Club", venue: "Supperclub · Amsterdam" },
  { kind: "video", cat: "club", id: "kRbBen_ATM8", cap: "Video", date: "11 Nov 2026", pre: "Live ", em: "set", venue: "Mr Bailly · Latin & urban mix" },
  { kind: "photo", cat: "club", album: "https://bailadembow.com/moments/SxSfcLUZsx8P33F0", shots: [`${BLOB}/2026-11-07_rotterdam_club-reverse/web/0005.jpg`, `${BLOB}/2026-11-07_rotterdam_club-reverse/web/0009.jpg`, `${BLOB}/2026-11-07_rotterdam_club-reverse/web/0006.jpg`], cap: "Photos · 84", date: "7 Nov 2026", pre: "Día de los ", em: "Muertos", venue: "Club Reverse · Rotterdam" },
  { kind: "photo", cat: "xl", album: "https://bailadembow.com/moments/1dOLNbAMj7ajTvui", shots: [`${BLOB}/2026-10-31_amsterdam_ijland/web/0013.jpg`, `${BLOB}/2026-10-31_amsterdam_ijland/web/0018.jpg`, `${BLOB}/2026-10-31_amsterdam_ijland/web/0023.jpg`], cap: "Photos · 280", date: "31 Oct 2026", pre: "The Latin ", em: "Halloween", venue: "IJLAND · Amsterdam" },
  { kind: "video", cat: "xl", id: "BqWAz5EcdKo", cap: "Video", date: "15 Oct 2026", pre: "Live DJ set part ", em: "3", venue: "Amsterdam goes full perreo" },
  { kind: "video", cat: "summer", id: "FFo6ebSIK24", cap: "Video", date: "28 Aug 2026", pre: "Perreo in ", em: "Amsterdam", venue: "Bad Bunny, Feid & El Alfa" },
  { kind: "video", cat: "summer", id: "OnSaVexDXOM", cap: "Video", date: "19 Aug 2026", pre: "Live DJ set ", em: "2026", venue: "Baile funk & urbano" },
  { kind: "video", cat: "club", id: "fD9fwrVa7Wk", cap: "Video", date: "12 Mar 2026", pre: "Best mix ", em: "2026", venue: "1 hour non-stop" },
  { kind: "video", cat: "xl", id: "enTrtZe-eeo", cap: "Video", date: "29 Aug 2025", pre: "Halloween ", em: "mix", venue: "Halloween 2024" },
  { kind: "video", cat: "summer", id: "gzPf1bX_JjQ", cap: "Video", date: "10 Jul 2025", pre: "Live set ", em: "Summer", venue: "Summer 2025 ft Tommy Tequila" },
  { kind: "video", cat: "summer", id: "KMPpY7GZsMk", cap: "Video", date: "10 Jul 2025", pre: "Live set ", em: "IJLAND", venue: "IJLAND ft DJ Elvis" },
  { kind: "video", cat: "summer", id: "wnHQetmyGHQ", cap: "Video", date: "9 Jul 2025", pre: "Live set ", em: "Summer", venue: "Summer 2025 ft DJ Bailly" },
  { kind: "video", cat: "xl", id: "hdzsZeXoxwk", cap: "Video", date: "10 Feb 2025", pre: "Baila x ", em: "Wonder", venue: "Wonder Experience Amsterdam" },
];

export const ArchivePageKargo = ({ events = [] }) => {
  const rootRef = useRef(null);
  const [filter, setFilter] = useState(""); // "" = all, else photo | video
  const [lbId, setLbId] = useState(null); // open YouTube lightbox video id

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

  // ----- lightbox: body lock + Escape -----
  useEffect(() => {
    if (!lbId) return;
    const onKey = (e) => { if (e.key === "Escape") setLbId(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lbId]);

  // ----- the rail: drag / wheel / idle drift, seamless loop, 3D curve
  // (identical mechanics to the agenda rail) -----
  useEffect(() => {
    const root = rootRef.current;
    const wrap = root?.querySelector("#events");
    const rail = root?.querySelector("#rail");
    const hint = root?.querySelector("#hint");
    if (!wrap || !rail) return;

    const n = ARCHIVE.length;
    const children = () => [...rail.children];
    const orig = children().slice(0, n);
    let x = 0, vx = 0, drag = false, sx = 0, lx = 0, loopW = 0, raf = 0;

    const measure = () => {
      const first = orig[0], last = orig[n - 1];
      if (first && last) loopW = last.offsetLeft + last.offsetWidth + 16 - first.offsetLeft;
    };
    measure();
    window.addEventListener("resize", measure);

    const curve = () => {
      if (window.innerWidth <= 760) { children().forEach((c) => { c.style.transform = ""; c.style.zIndex = ""; }); return; }
      const mid = window.innerWidth / 2;
      children().forEach((c) => {
        const r = c.getBoundingClientRect();
        const d = (r.left + r.width / 2 - mid) / window.innerWidth;
        const ry = Math.max(-28, Math.min(28, -d * 34));
        const tz = -Math.abs(d) * 220;
        c.style.transform = `rotateY(${ry.toFixed(2)}deg) translateZ(${tz.toFixed(1)}px)`;
        c.style.zIndex = String(100 - Math.round(Math.abs(d) * 100));
      });
    };
    const render = () => {
      if (x > 0) x -= loopW;
      if (x < -loopW) x += loopW;
      rail.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      curve();
    };

    const onDown = (e) => {
      if (e.button && e.button !== 0) return;
      if (e.target.closest(".nav,.filters,.tix,.owner")) return;
      drag = true; sx = e.clientX; lx = e.clientX; vx = 0; rail.classList.add("drag");
    };
    const onMove = (e) => { if (!drag) return; const dx = e.clientX - lx; lx = e.clientX; x += dx; vx = dx; render(); };
    const onUp = (e) => {
      if (!drag) return;
      drag = false; rail.classList.remove("drag");
      if (Math.abs(e.clientX - sx) > 6) { rail.dataset.moved = "1"; setTimeout(() => delete rail.dataset.moved, 80); }
    };
    const onDragStart = (e) => e.preventDefault();
    const onClickCapture = (e) => { if (rail.dataset.moved) { e.preventDefault(); e.stopPropagation(); } };
    const onWheel = (e) => {
      x -= (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 1.1;
      vx = 0; render();
      if (hint) hint.classList.add("hide");
    };

    wrap.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    rail.addEventListener("dragstart", onDragStart);
    rail.addEventListener("click", onClickCapture, true);
    window.addEventListener("wheel", onWheel, { passive: true });

    const loop = () => {
      if (!drag) {
        if (Math.abs(vx) > 0.05) { x += vx; vx *= 0.94; render(); }
        else { x -= 0.35; render(); }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const hintT = setTimeout(() => hint && hint.classList.add("hide"), 4000);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(hintT);
      window.removeEventListener("resize", measure);
      wrap.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      rail.removeEventListener("dragstart", onDragStart);
      rail.removeEventListener("click", onClickCapture, true);
      window.removeEventListener("wheel", onWheel);
    };
  }, []);

  // ----- video cards: hover plays the clip muted inside the block -----
  useEffect(() => {
    const rail = rootRef.current?.querySelector("#rail");
    if (!rail) return;
    const vids = [...rail.querySelectorAll(".card.video")];
    const timers = new Map();
    const enter = (c) => {
      const id = c.dataset.yt;
      const live = c.querySelector(".live");
      if (!id || !live) return;
      timers.set(c, setTimeout(() => {
        live.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&start=30" allow="autoplay; encrypted-media"></iframe>`;
        c.classList.add("playing");
      }, 350));
    };
    const leave = (c) => {
      clearTimeout(timers.get(c));
      c.classList.remove("playing");
      setTimeout(() => { if (!c.classList.contains("playing")) { const live = c.querySelector(".live"); if (live) live.innerHTML = ""; } }, 800);
    };
    const onEnter = (e) => enter(e.currentTarget);
    const onLeave = (e) => leave(e.currentTarget);
    vids.forEach((c) => { c.addEventListener("mouseenter", onEnter); c.addEventListener("mouseleave", onLeave); });
    return () => {
      vids.forEach((c) => { c.removeEventListener("mouseenter", onEnter); c.removeEventListener("mouseleave", onLeave); clearTimeout(timers.get(c)); });
    };
  }, []);

  // A video card opens the lightbox instead of navigating to YouTube
  // (unless a drag just happened).
  const openLb = (id) => (e) => {
    e.preventDefault(); e.stopPropagation();
    if (rootRef.current?.querySelector("#rail")?.dataset.moved) return;
    setLbId(id);
  };

  const renderCard = (a, i, pass) => {
    const on = !filter || a.kind === filter;
    const key = `${pass}-${i}`;
    const common = {
      className: `card ev${on ? " on" : ""} ${a.kind}`,
      "data-kind": a.kind,
      "data-cat": a.cat,
    };
    const idx = <span className="idx">{String(i + 1).padStart(2, "0")}</span>;
    const info = (ctaLabel) => (
      <div className="info">
        <span className="date">{a.date}</span>
        <p className="ttl">{a.pre}<i>{a.em}</i></p>
        <span className="venue">{a.venue}</span>
        <span className="cta">{ctaLabel}<i /></span>
      </div>
    );

    if (a.kind === "photo") {
      return (
        <a key={key} {...common} href={a.album} target="_blank" rel="noopener">
          <div className="ph">
            {a.shots.map((s, k) => <img key={k} className={`s${k}`} src={s} alt="" loading="lazy" onError={(ev) => ev.currentTarget.remove()} />)}
          </div>
          {idx}
          <span className="cat">{a.cap}</span>
          {info("View album")}
        </a>
      );
    }
    return (
      <a key={key} {...common} data-yt={a.id} href={`https://www.youtube.com/watch?v=${a.id}`} target="_blank" rel="noopener" onClick={openLb(a.id)}>
        <div className="ph">
          <img className="s0" src={yt(a.id)} alt="" loading="lazy" />
          <div className="live" />
          <i className="play" />
        </div>
        {idx}
        <span className="cat">{a.cap}</span>
        {info("Watch")}
      </a>
    );
  };

  return (
    <div ref={rootRef}>
      {/* Crawler / screen-reader page heading. The archive is a draggable 3D
          rail with no room for a printed H1, so the real heading lives here
          for search engines and assistive tech. */}
      <header className="sr-only">
        <h1>Archive — Baila Dembow photos and aftermovies</h1>
        <p>Photo albums and aftermovies from past Baila Dembow Latin nights across the Netherlands, from club takeovers to our XL editions and the Amsterdam Latin Halloween Festival.</p>
      </header>

      <KargoTickets events={events} />

      {/* mid-height nav (Archive active) */}
      <nav className="nav">
        <a className="n1 active" href="/archive" aria-current="page">Archive<small id="clock">--:-- --</small></a>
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

      <main className="events rail-wrap" id="events" data-kind={filter || undefined}>
        <div className="rail" id="rail">
          {[0, 1, 2].map((pass) => ARCHIVE.map((a, i) => renderCard(a, i, pass)))}
        </div>
      </main>

      <div className="filters" id="filters">
        <button className={`all${filter === "" ? " active" : ""}`} type="button" onClick={() => setFilter("")}><i />All</button>
        <button className={`photos${filter === "photo" ? " active" : ""}`} type="button" onClick={() => setFilter("photo")}><i />Photos</button>
        <button className={`videos${filter === "video" ? " active" : ""}`} type="button" onClick={() => setFilter("video")}><i />Videos</button>
      </div>

      <div className="corner">Past nights · <b>2025 – 2026</b></div>
      <div className="hint" id="hint">Photos &amp; videos · drag</div>

      <nav className="legal">
        <a href="/about">About</a><a href="/press">Press</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a>
      </nav>
      <a className="owner" href="https://housedecoded.com" target="_blank" rel="noopener">Owned by <b>House Decoded</b></a>

      {/* video lightbox */}
      <div className={`lb${lbId ? " open" : ""}`} id="lb" onClick={(e) => { if (e.target === e.currentTarget) setLbId(null); }}>
        <button className="x" id="lbx" type="button" aria-label="Close" onClick={() => setLbId(null)}>Close</button>
        <div className="fr" id="lbf">
          {lbId && (
            <iframe
              title="Baila Dembow aftermovie"
              src={`https://www.youtube-nocookie.com/embed/${lbId}?autoplay=1&rel=0&modestbranding=1`}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ArchivePageKargo;
