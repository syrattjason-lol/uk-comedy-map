/* ---------- GET VENUE SLUG ---------- */

const slug = window.location.pathname
.split("/")
.pop()
.replace(".html","");

/* ---------- LOAD DATA ---------- */

Promise.all([
fetch("/data/venues.json").then(r=>r.json()),
fetch("/data/shows.json").then(r=>r.json()),
fetch("/data/clubs.json").then(r=>r.json())
])

.then(([venues,shows,clubs])=>{

const venue = venues.find(v => v.slug === slug);

if(!venue) return;

/* ---------- VENUE DETAILS ---------- */

const nameEl = document.getElementById("venueName");
const addressEl = document.getElementById("venueAddress");

if(nameEl) nameEl.textContent = venue.name;

if(addressEl){
addressEl.textContent =
venue.street + ", " + venue.city;
}

const container = document.getElementById("venueShows");

if(!container) return;

/* ---------- MATCH SHOWS ---------- */

const venueShows = shows.filter(show =>
show.venueSlug === venue.slug
);

/* ---------- MATCH CLUB NIGHTS ---------- */

const venueClubs = clubs.filter(club =>
club.venueSlug === venue.slug
);

/* ---------- COMBINE LISTINGS ---------- */

const listings = [

...venueClubs.map(club => ({
comedian: club.name,
venue: club.venue,
date: club.schedule,
tickets: club.tickets,
image: club.image
})),

...venueShows

];


// Push booking intent to the existing Google Tag Manager container.
function ukcmTrackTicketClick(link, show) {
  const raw = (link.getAttribute('href') || '').trim();
  if (!raw || raw.startsWith('#')) return;
  let url;
  try { url = new URL(raw, window.location.href); } catch { return; }
  const host = url.hostname.replace(/^www\./i, '').toLowerCase();
  const ownHost = window.location.hostname.replace(/^www\./i, '').toLowerCase();
  if (!['http:', 'https:'].includes(url.protocol) || host === ownHost ||
      host === 'ukcomedymap.co.uk' || host.endsWith('.ukcomedymap.co.uk')) return;
  const value = v => String(v ?? '').trim().slice(0, 100) || 'unknown';
  const price = String(show.price ?? show.ticket_price ?? show.cost ?? '').trim();
  const priceCategory = /pay\s*what|donation|pwyw/i.test(price) ? 'pay what you want'
    : /^(?:free|£?\s*0(?:\.00)?\s*(?:gbp)?)$/i.test(price) ? 'free'
    : /free/i.test(price) ? 'mixed or unknown'
    : /£\s*[1-9]\d*|£\s*0\.\d*[1-9]/.test(price) ? 'paid' : 'unknown';
  const type = show.open_mic === true || show.open_mic === 'true' ? 'open mic' : show.type || show.category;
  (window.dataLayer = window.dataLayer || []).push({
    event: 'ticket_click',
    show_name: value(show.comedian || show.title || show.name || show.event),
    venue_name: value(show.venue),
    show_city: value(show.city),
    show_type: value(type),
    ticket_price_category: priceCategory,
    ticket_provider: value(host),
    link_url: url.href
  });
}
function ukcmBindTicketClick(link, show) {
  if (!link) return;
  link.addEventListener('click', () => ukcmTrackTicketClick(link, show));
  link.addEventListener('auxclick', e => {
    if (e.button === 1) ukcmTrackTicketClick(link, show);
  });
}

/* ---------- RENDER CARDS ---------- */

listings.forEach(item => {

const card = document.createElement("article");

card.className = "show-card";

card.innerHTML = `

<div class="show-image">
<img src="${item.image}" alt="${item.comedian}">
</div>

<div class="show-card-content">

<h3>${item.comedian}</h3>

<p class="venue">${item.venue}</p>

<p class="meta">📅 ${item.date}</p>

<a class="ticket-btn" href="${item.tickets}" target="_blank">
Tickets
</a>

</div>

`;

ukcmBindTicketClick(card.querySelector('.ticket-btn'), { ...item, city: item.city || venue.city });
container.appendChild(card);

});

})
.catch(err => {

const container = document.getElementById("venueShows");

if(container){
container.innerHTML =
'<div class="empty-state">Could not load venue listings.</div>';
}

});