import { KargoDocPage } from "./KargoDocPage";

// Press & media (Kargo v2). Ported 1:1 from the redesign's press page.

const KEYWORDS = [
  "Latin Event Amsterdam", "Latin Event Netherlands", "Latin Party", "Dembow", "Reggaeton",
  "Latin Event Rotterdam", "Reggaeton Amsterdam", "Latin Club Amsterdam", "Dembow Party", "Caribbean Party Netherlands",
];

export const PressPageKargo = ({ events = [] }) => (
  <KargoDocPage events={events} corner={<>Press · <b>KVK 67994725</b></>} tex="/kargo/tex-xl.webp">
    <span className="kick">Press &amp; media</span>
    <h1>Baila Dembow <i>press kit</i></h1>

    <h2>About Baila Dembow</h2>
    <p>Baila Dembow is one of the leading Latin event organisers in the Netherlands, pioneering the reggaeton and dembow party scene in Amsterdam, Rotterdam and beyond. Founded as a cultural movement, we bring authentic Caribbean music experiences to European audiences.</p>
    <p>Our Latin party events feature world-class sound systems, professional dancers, CO2 blasts, confetti drops and an atmosphere that transports attendees to the heart of Latin America. We’ve hosted thousands of party-goers and continue to grow as a leading Latin event brand in the Netherlands.</p>

    <h2>Key facts</h2>
    <ul>
      <li><strong>Founded</strong> 2018, Amsterdam</li>
      <li><strong>Event types</strong> Reggaeton, dembow, Latin party</li>
      <li><strong>Cities</strong> Amsterdam, Rotterdam, Den Haag, Groningen, Eindhoven, Leiden, European expansion</li>
      <li><strong>Venue capacity</strong> 500 to 2000+ attendees</li>
      <li><strong>Community</strong> 25K+ members</li>
      <li><strong>Parent company</strong> House Decoded Events (KVK 67994725)</li>
    </ul>

    <h2>Contact</h2>
    <ul>
      <li><strong>Press inquiries</strong> <a href="mailto:ask@housedecoded.com">ask@housedecoded.com</a></li>
      <li><strong>Instagram</strong> <a href="https://www.instagram.com/baila.dembow/" target="_blank" rel="noopener">@baila.dembow</a></li>
      <li><strong>Facebook</strong> <a href="https://www.facebook.com/baila.dembow" target="_blank" rel="noopener">facebook.com/baila.dembow</a></li>
      <li><strong>TikTok</strong> <a href="https://www.tiktok.com/@baila.dembow" target="_blank" rel="noopener">@baila.dembow</a></li>
      <li><strong>YouTube</strong> <a href="https://www.youtube.com/@baila.dembow" target="_blank" rel="noopener">@baila.dembow</a></li>
    </ul>

    <h2>Keywords</h2>
    <div className="tags">
      {KEYWORDS.map((k) => <span key={k}>{k}</span>)}
    </div>

    <h2>Photos and video</h2>
    <p>Press photos and aftermovies are in the <a href="/archive">Archive</a>. Credit “Baila Dembow / House Decoded Events”.</p>
  </KargoDocPage>
);

export default PressPageKargo;
