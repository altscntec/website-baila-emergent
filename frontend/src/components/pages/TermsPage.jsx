// Single-page Terms & Conditions — door policy, tickets, house rules and
// photo/video consent, in one canonical place. Linked from the footer next
// to Cookie Settings, and from the cookie consent banner. Rendered in the
// Kargo doc style; the legal copy is unchanged.
import { KargoDocPage } from './KargoDocPage';

export const TermsPage = ({ events = [] }) => {
  return (
    <KargoDocPage events={events} corner={<>Terms · <b>House Decoded</b></>} tex="/kargo/tex-club.webp">
      <span className="kick">Terms</span>
      <h1>Terms &amp; <i>conditions</i></h1>
      <p className="upd">Last updated 1 September 2026</p>

      <section>
        <h2>Door Policy</h2>
        <ul>
          <li>No hats — unless the venue says otherwise, so check with them directly.</li>
          <li>No tracksuits or trainers.</li>
          <li>No bags for men on the dancefloor.</li>
          <li>Minimum age 18, unless stated otherwise for a specific event — ID is mandatory. No ID, no entry.</li>
        </ul>
      </section>

      <section>
        <h2>Tickets</h2>
        <p>Tickets are non-refundable, except if an event is cancelled or postponed for any reason. You're welcome to resell your ticket on TicketSwap or exchange it privately with someone else.</p>
      </section>

      <section>
        <h2>House Rules</h2>
        <ul>
          <li>Treat everyone with respect, whatever their sexual preference, ethnicity or gender.</li>
          <li>Be quiet and respect our neighbours when you leave, and keep the surrounding area clean.</li>
          <li>Take care of your personal belongings, especially in case of an emergency, and follow staff instructions at all times.</li>
        </ul>
        <p><strong>Not allowed:</strong></p>
        <ul>
          <li>Intolerance, sexism, violence or racism.</li>
          <li>Bringing your own food or drinks in or out of the venue.</li>
          <li>Weapons or hard drugs.</li>
        </ul>
      </section>

      <section>
        <h2>Photos &amp; Video</h2>
        <p>Taking pictures and videos at our events is allowed. By entering a Baila Dembow event, you agree that the organiser of that event can use footage recorded there for marketing purposes.</p>
      </section>

      <section>
        <h2>Cookies</h2>
        <p>We use cookies to run this site, understand how it's used, and — where you've given marketing consent — for advertising. You can review or change your choice any time via Cookie Settings in the footer. See our House Rules and Door Policy above for the terms that apply at our events. Our <a href="/privacy">privacy notice</a> explains what happens to your data, including when you buy a ticket.</p>
      </section>
    </KargoDocPage>
  );
};
