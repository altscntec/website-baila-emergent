import { eventDay, eventUrgency } from '../../utils/helpers';
import { useRef, useState, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { trackTicketClick } from '../../utils/tracking';
import { SoldOutCta } from '../common/SoldOutCta';

const formatDate = (date) =>
  eventDay(date).toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' });

export const AgendaSection = ({ events }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  // Date-based urgency is client-only so the prerendered HTML never bakes a stale countdown.
  const [now, setNow] = useState(null);
  useEffect(() => setNow(new Date()), []);

  return (
    <section id="agenda" className="py-24 md:py-32" ref={ref} data-testid="agenda-section" style={{ background: '#0A0A0A' }}>
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <p className="text-[#FFE14D] font-extrabold text-xs md:text-sm tracking-[0.35em] uppercase mb-4">Upcoming Events</p>
          <h2 className="font-display text-white text-[clamp(3.5rem,10vw,8rem)] leading-[0.9]">Agenda.</h2>
        </motion.div>

        {events.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            data-testid="agenda-empty-state"
            className="max-w-xl mx-auto text-center border border-white/10 rounded-2xl py-12 px-8 bg-white/[0.02]"
          >
            <div className="text-5xl mb-4">🐰</div>
            <h3 className="font-display text-2xl md:text-3xl text-white mb-3">New dates dropping soon</h3>
            <p className="text-gray-400 mb-6">
              The next Baila Dembow edition is being announced. Follow along
              so you're the first to know when tickets open.
            </p>
            <a
              href="https://www.instagram.com/baila.dembow/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FF0080] text-white font-semibold hover:opacity-90 transition"
            >
              Follow @baila.dembow
            </a>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 max-w-5xl mx-auto">
          {[...events].sort((a, b) => a.date.localeCompare(b.date)).map((event, index) => {
            const urg = now ? eventUrgency(event) : null;
            return (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.1 * index }}
              className="rounded-2xl overflow-hidden bg-[#141414]"
              data-testid={`event-card-${index}`}
            >
              {/* Full poster, no crop */}
              <div className="relative overflow-hidden">
                <img
                  src={event.image_url}
                  alt={event.title}
                  className="w-full h-auto"
                  loading="lazy"
                />
                {event.sold_out && (
                  <span className="absolute top-8 -left-16 -rotate-[32deg] bg-[#FF3B30] text-white font-extrabold tracking-[0.3em] text-sm px-20 py-2 shadow-lg">SOLD OUT</span>
                )}
                {!event.sold_out && urg?.countdown && (
                  <span className="absolute top-4 right-4 px-3 py-1.5 rounded-full text-xs font-extrabold bg-black/75 text-white border border-white/25 backdrop-blur-sm">{urg.countdown}</span>
                )}
                {!event.sold_out && urg?.corner && (
                  <span className={`absolute top-4 left-4 px-3 py-1.5 rounded-lg text-xs font-extrabold uppercase tracking-[0.15em] text-white ${urg.days === 0 ? 'bg-[#FF1F4B] animate-pulse' : 'bg-gradient-to-r from-[#FF2D7E] to-[#FF8A3D]'}`}>{urg.corner}</span>
                )}
              </div>
              <div className="p-6 md:p-8">
                <h3 className="font-display text-white text-3xl md:text-4xl mb-2">{event.city}.</h3>
                <p className="text-[#FFE14D] font-extrabold uppercase tracking-wider text-sm mb-1">
                  {formatDate(event.date)} · {event.time}
                </p>
                <p className="text-gray-400 text-sm mb-6">{event.venue}</p>
                {event.sold_out ? (
                  <SoldOutCta tone="dark" align="center" testId={`event-cta-${index}-sold-out`} />
                ) : (
                  <a
                    href={event.ticket_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center bg-[#FFE14D] text-black font-extrabold py-4 rounded-full text-lg hover:bg-white transition-colors duration-300"
                    data-testid={`event-cta-${index}`}
                    onClick={() => trackTicketClick(event.title, event.ticket_url)}
                  >
                    {(urg?.cta || 'Get Tickets').toUpperCase()}
                  </a>
                )}
                {event.landing_page && (
                  <a
                    href={event.landing_page}
                    className="block w-full text-center mt-3 border-2 border-white/25 text-white font-extrabold py-3.5 rounded-full text-base hover:bg-white hover:text-black hover:border-white transition-colors duration-300"
                    data-testid={`event-more-info-${index}`}
                  >
                    MORE INFO
                  </a>
                )}
              </div>
            </motion.div>
            );
          })}
        </div>

        {/* Crawlable at-a-glance table — snippet-friendly summary of all dates */}
        {events.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="max-w-5xl mx-auto mt-16 overflow-x-auto"
            data-testid="agenda-table"
          >
            <h3 className="font-display text-white text-2xl md:text-3xl mb-5 text-center">All upcoming Baila Dembow events</h3>
            <table className="w-full text-left text-sm md:text-base border-collapse">
              <thead>
                <tr className="text-[#FFE14D] uppercase tracking-wider text-xs md:text-sm">
                  <th className="py-3 px-4 border-b border-white/15 font-extrabold">Date</th>
                  <th className="py-3 px-4 border-b border-white/15 font-extrabold">Event</th>
                  <th className="py-3 px-4 border-b border-white/15 font-extrabold">City</th>
                  <th className="py-3 px-4 border-b border-white/15 font-extrabold">Venue</th>
                  <th className="py-3 px-4 border-b border-white/15 font-extrabold">Doors</th>
                  <th className="py-3 px-4 border-b border-white/15 font-extrabold">Tickets</th>
                </tr>
              </thead>
              <tbody className="text-gray-300">
                {[...events].sort((a, b) => a.date.localeCompare(b.date)).map((e) => (
                  <tr key={e.id} className="hover:bg-white/[0.04]">
                    <td className="py-3 px-4 border-b border-white/10 whitespace-nowrap font-semibold text-white">{formatDate(e.date)}</td>
                    <td className="py-3 px-4 border-b border-white/10">{e.title}</td>
                    <td className="py-3 px-4 border-b border-white/10">{e.city}</td>
                    <td className="py-3 px-4 border-b border-white/10">{e.venue}</td>
                    <td className="py-3 px-4 border-b border-white/10 whitespace-nowrap">{e.time}</td>
                    <td className="py-3 px-4 border-b border-white/10">
                      {e.sold_out ? (
                        <span className="font-bold text-[#FF6B60] uppercase tracking-wider text-xs md:text-sm">Sold out</span>
                      ) : (
                        <a
                          href={e.ticket_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#FFE14D] font-bold hover:text-white transition-colors underline underline-offset-2"
                          onClick={() => trackTicketClick(`${e.title} - table`, e.ticket_url)}
                        >
                          Get tickets
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}
      </div>
    </section>
  );
};
