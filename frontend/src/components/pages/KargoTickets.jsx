import { useEffect, useMemo, useState } from "react";

// Shared Kargo "Tickets" pill + liquid-glass overlay. Every kargo page carries
// it (the design's #tix is wired on every page), so Events / Archive / Contact
// all render this. Driven by the real upcoming EVENTS; links go to Weeztix.

const DISPLAY = {
  "ijland-nye-dec31-2026": { pre: "Indoor Fest ", em: "NYE" },
  "rotterdam-reverse-nye-dec31-2026": { pre: "NYE ", em: "2027" },
  "denhaag-westwood-jan16-2027": { pre: "Westwood ", em: "Den Haag" },
  "amsterdam-supperclub-jan30-2027": { pre: "Supper", em: "club" },
  "rotterdam-maassilo-feb6-2027": { pre: "Año nuevo, ", em: "casa nueva" },
};

const fmtDate = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const startOfToday = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
const daysLeft = (dateStr) => Math.round((new Date(dateStr + "T00:00:00") - startOfToday()) / 864e5);
const shortVenue = (venue) => (venue || "").split(",")[0].trim();
const displayName = (e) => DISPLAY[e.id] || { pre: (e.title || "").split("//")[0].trim(), em: "" };

export const KargoTickets = ({ events = [] }) => {
  const [open, setOpen] = useState(false);

  const list = useMemo(
    () => events.map((e) => ({ ...e, dl: daysLeft(e.date) })).filter((e) => e.dl >= 0).sort((a, b) => a.dl - b.dl),
    [events]
  );

  useEffect(() => {
    if (!open) return;
    document.body.classList.add("tix-open");
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.classList.remove("tix-open"); window.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <>
      <button className="tix" id="tix" type="button" onClick={() => setOpen(true)}><b />Tickets<i /></button>

      <div className={`tixo${open ? " open" : ""}`} id="tixo" onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
        <div className="glass" role="dialog" aria-label="Tickets">
          <button className="x" type="button" aria-label="Close" onClick={() => setOpen(false)}>×</button>
          <div className="hd"><h2>Upcoming <i>events</i></h2><span>{list.length} nights · NL</span></div>
          <div className="cols"><span>Poster</span><span>Location</span><span>Days left</span><span style={{ textAlign: "right" }}>Tickets</span></div>
          {list.map((e) => {
            const nm = displayName(e);
            return (
              <div className="row" key={e.id}>
                {e.image_url ? <img className="po" src={e.image_url} alt="" loading="lazy" /> : <span className="po" />}
                <div className="loc">
                  <em>{nm.pre}{nm.em}</em>
                  <span>{e.city} · {shortVenue(e.venue)}</span>
                  <small>{fmtDate.format(new Date(e.date + "T12:00:00"))} · {e.time}</small>
                </div>
                <div className="days">
                  {e.dl === 0 ? <b>Tonight</b> : e.dl === 1 ? <><b>1</b><span>day left</span></> : <><b>{e.dl}</b><span>days left</span></>}
                </div>
                {e.sold_out ? (
                  <span className="buy soon">Sold out</span>
                ) : e.ticket_url ? (
                  <a className="buy" href={e.ticket_url} target="_blank" rel="noopener">Buy now<i /></a>
                ) : (
                  <span className="buy soon">Tickets soon</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default KargoTickets;
