/* Page-specific live listings for UK Comedy Map blog guides.
   Reads the site's existing /data/shows.json; no extra scraper or server needed.
   Uses venue/title names (NOT show.type, which may be unreliable in old exports).
*/
(() => {
  'use strict';
  const sections = [...document.querySelectorAll('[data-blog-shows]')];
  if (!sections.length) return;
  const text = value => String(value == null ? '' : value).toLowerCase().replace(/&amp;/g, '&').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const has = (source, aliases) => aliases.some(alias => text(source).includes(text(alias)));
  const metroCity = (s, area) => {
    const c = text(s.city);
    if (area === 'london') return c === 'london' || c === 'greater london';
    if (area === 'manchester') return c === 'manchester' || c === 'salford';
    if (area === 'greater-manchester') return ['manchester','salford','stockport','bury','altrincham','oldham','chorley','cheadle','saddleworth','glossop','congleton','lymm','padiham','lancaster'].includes(c);
    return true;
  };
  const localDate = () => {
    const n = new Date();
    return [n.getFullYear(), String(n.getMonth()+1).padStart(2,'0'), String(n.getDate()).padStart(2,'0')].join('-');
  };
  const venues = {
    london: ['angel comedy','the bill murray','bill murray','camden head','eagle eats','rye lane ruckus','downstairs at the kings head','downstairs at the king','the kings head muswell hill','pub on the park','quinns','quinn s'],
    openmic: ['frog bucket','frog and bucket','creatures','ape apple','ape and apple','laughienda','lion s den','fitzgerald','stage radio','stage and radio','comedy balloon'],
    manchester: ['frog bucket','frog and bucket','creatures','xs malarkey','53two','laughienda','lion s den','club 9','banyan tree','manfords comedy club','manford s comedy club','didsbury comedy club','heatons comedy club','oldham comedy club','off the rails comedy club','hope mill theatre','chorley little theatre','altrincham garrick']
  };
  const micTitle = /\b(beat the frog|comedy balloon|easy comedy|laughienda|comedy circus|open mic|open mike|new act|new material|hatched|work in progress|wip|try out|tryout|comedy bingo|comedy at the fitzgerald)\b/i;
  const tourNames = ['peter kay','jimmy carr','bill bailey','ricky gervais','jason manford','romesh ranganathan','chris ramsey','sophie duker','maisie adam','susan calman','phil ellis','rob auton','stephen bailey','nick doody','alistair barrie','steve gribbin'];
  function matches(s, type) {
    const title = String(s.comedian || s.title || '');
    const venue = String(s.venue || '');
    if (type === 'free-london') return metroCity(s,'london') && (has(venue,venues.london) || has(title,['rye lane ruckus','angel comedy','quintessentially comedy','comedy industrial complex']));
    if (type === 'open-mic-manchester') return metroCity(s,'manchester') && micTitle.test(title) && (has(venue,venues.openmic) || has(title,['beat the frog','comedy balloon','laughienda','easy comedy']));
    if (type === 'clubs-manchester') return metroCity(s,'greater-manchester') && (
      (has(venue,venues.manchester) && (!has(venue,['53two','banyan tree','lion s den','hope mill theatre','chorley little theatre','altrincham garrick']) || has(title,['xs malarkey','club 9','laughienda','manford']))) || has(title,['xs malarkey','laughienda','club 9 comedy','beat the frog','manfords comedy club','manford s comedy club'])
    );
    if (type === 'touring') return has(title,tourNames) && !/\b(tribute|lookalike|impersonator|impressionist)\b/i.test(title);
    return false;
  }
  function displayTicketPrice(value) {
    const raw = String(value ?? '').trim();
    if (!raw) return '';
    if (/^free$/i.test(raw)) return 'Free';
    const amounts = [...raw.matchAll(/£\s*(\d[\d,]*(?:\.\d{1,2})?)/g)]
      .map(match => Number(match[1].replace(/,/g, '')))
      .filter(Number.isFinite);
    if (amounts.length < 2) return raw;
    const max = Math.max(...amounts);
    return '£' + (Number.isInteger(max) ? String(max) : max.toFixed(2))
      + (/booking fee/i.test(raw) ? ' + booking fee' : '');
  }
  function price(s) {
    return displayTicketPrice(s.price ?? s.ticket_price ?? s.cost) || 'Check ticket price';
  }
  function httpsUrl(v) {
    const value = String(v || '');
    try { const u = new URL(value, window.location.origin); return ['http:', 'https:'].includes(u.protocol) && value !== '#' ? u.href : ''; }
    catch { return ''; }
  }
  function make(tag, className, string) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (string !== undefined) el.textContent = String(string);
    return el;
  }
  function formatDate(dateText) {
    const date = new Date(String(dateText).slice(0,10) + 'T12:00:00');
    return Number.isNaN(date.getTime()) ? String(dateText).slice(0,10) : date.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
  }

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


// Venue imagery is a fallback, never a replacement for a valid event poster.
const UKCM_VENUE_IMAGE_RULES = [["manchester","creatures comedy|creatures of the night","/images/venues/creatures-comedy-manchester-1.webp"],["manchester","frog (?:and|&) bucket","/images/venues/frog-and-bucket.jpg"],["manchester","xs malarkey","/images/venues/xs-malarkey.jpg"],["manchester","comedy store","/images/venues/comedy-store-manchester.jpg"],["manchester","laughienda","/images/venues/laughienda.jpg"],["manchester","stage (?:and|&) radio","/images/venues/stage-radio.jpg"],["manchester","fitzgerald","/images/venues/fitzgerald.jpg"],["liverpool","hot water|blackstock market","/images/venues/hot-water.jpg"],["london","(?:top secret.*(?:170a? drury|drury lane)|170a? drury lane)","https://static.designmynight.com/uploads/2015/03/tscc2-optimised.jpg"],["london","(?:top secret.*23 kingsway|23 kingsway)","https://eventsforlondon.co.uk/wp-content/uploads/2025/01/6ea10f59-ed56-4104-b12c-9190f2f65b7a-1536x864.jpg"],["london","the comedy store|^comedy store","https://d32gdelsrn6r8o.cloudfront.net/images/130-4083406-ian-stone-web1-cs-rsc4702.jpg"],["london","bill murray","https://dice-media.imgix.net/attachments/2025-04-21/b4ddb4ff-4bb2-4ea3-ac22-a1dec1acdd36.jpg?rect=0%2C0%2C768%2C768&w=768"],["leeds","(?:hi\\s*fi|hifi) club","https://thehificlub.co.uk/wp-content/uploads/2023/05/15-10-16-Comedy-33-scaled.jpg"],["leeds","the wardrobe|^wardrobe","https://www.thewardrobe.co.uk/wp-content/uploads/2023/02/Venue-23--600x400.jpg"],["birmingham","glee","https://www.glee.co.uk/wp-content/uploads/bb-plugin/cache/Glee_Club_-Main_Room_Stage-Front-on-with-seatingJack-Spicer-Adams-2014-panorama-322245a30c7177552d35bfee72a75293-5c7fde46e7860.jpg"],["bristol","the gaffe|gaffe comedy","https://images.squarespace-cdn.com/content/v1/67bc87b3707d89220a331720/db0cd2f7-f29f-4f50-812b-32c111629429/BristolComedyFestival2026-14.jpg?format=750w"],["bristol","hen (?:and|&) chicken|comedy box","https://www.thecomedybox.co.uk/site/files/Hen%20Studio%20-%20pre-show.jpg"]];
function ukcmVenueFallback(show) {
  const city=String(show.city||'').trim().toLowerCase();
  const venue=String(show.venue||'').toLowerCase().replace(/&amp;/g,'&');
  const title=String(show.comedian||show.title||'').toLowerCase();
  const address=city==='london' && /top secret/.test(venue) ? venue+' '+title : venue;
  const rule=UKCM_VENUE_IMAGE_RULES.find(([c,p])=>(city===c||(c==='london'&&city==='greater london'))&&new RegExp(p,'i').test(address));
  return rule ? rule[2] : '/images/default-comedy.jpg';
}
function ukcmSelectImage(show) {
  const fallback=ukcmVenueFallback(show);
  const known=new Set(UKCM_VENUE_IMAGE_RULES.map(r=>r[2]));
  for(const raw of [show.image,show.image_url,show.poster,show.thumbnail]){
    const value=String(raw||'').trim();
    if(!value||/default[-_ ]?comedy|placeholder|logo\.(?:png|svg)|favicon/i.test(value)||known.has(value))continue;
    if(/^https?:\/\//i.test(value)||/^\/images\//.test(value)||/^data:image\//i.test(value))return value;
  }
  return fallback;
}
function ukcmImageError(img, fallback) {
  if(img.getAttribute('src')!==fallback && !img.dataset.venueFallbackTried){
    img.dataset.venueFallbackTried='true'; img.src=fallback; return;
  }
  img.onerror=null;
  if(img.getAttribute('src')!=='/images/default-comedy.jpg')img.src='/images/default-comedy.jpg';
}

  function renderCard(s) {
    const card = make('article','blog-show-card');
    const imgURL = ukcmSelectImage(s);
    if (imgURL) {
      const img = make('img','blog-show-card__image');
      img.src = imgURL; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
      img.onerror = () => ukcmImageError(img, ukcmVenueFallback(s));
      card.appendChild(img);
    }
    const body = make('div','blog-show-card__body');
    body.appendChild(make('h3','blog-show-card__title',s.comedian || s.title));
    body.appendChild(make('p','blog-show-card__meta',s.venue || 'Venue to confirm'));
    body.appendChild(make('p','blog-show-card__meta',s.city || 'UK'));
    body.appendChild(make('p','blog-show-card__meta blog-show-card__date',formatDate(s.date)));
    if (s.time) body.appendChild(make('p','blog-show-card__meta',s.time));
    body.appendChild(make('span','blog-show-card__price',price(s)));
    const link = httpsUrl(s.tickets || s.ticket_url || s.url);
    if (link) { const a=make('a','blog-show-card__link','Show details & tickets'); a.href=link; a.target='_blank'; a.rel='noopener noreferrer'; ukcmBindTicketClick(a, s); body.appendChild(a); }
    card.appendChild(body);
    return card;
  }
  function renderSection(section, shows) {
    const type = section.dataset.blogShows;
    const target = section.querySelector('[data-show-results]');
    const more = section.querySelector('[data-show-more]');
    if (!target) return;
    const cutoff=localDate();
    const seen = new Set();
    let matchesForPage=shows.filter(s => {
      const date=String(s.date||'').slice(0,10);
      const name = text(s.comedian || s.title);
      if (!name || ['nearby accommodation','description','dates and tickets','tickets','book now','contact us','more info','upcoming events','upcoming shows','website','find tickets'].includes(name)) return false;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < cutoff || !matches(s,type)) return false;
      const key=[text(s.city),text(s.venue),date,text(s.comedian || s.title)].join('|');
      if (seen.has(key)) return false;
      seen.add(key);return true;
    }).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
    // A named comedian is more reliable for touring than legacy type:'tour'.
    const perPage=6; let showing=0;
    const add = () => {
      const next=matchesForPage.slice(showing,showing+perPage);
      next.forEach(s => target.appendChild(renderCard(s)));
      showing += next.length;
      more.hidden = showing >= matchesForPage.length;
      more.textContent = `Load more shows (${matchesForPage.length - showing} left)`;
    };
    target.replaceChildren();
    if (!matchesForPage.length) {
      target.appendChild(make('p','blog-shows__status','No upcoming matching listings in the current feed. You can still check the venue links and the main show listings for more dates.'));
      more.hidden=true;return;
    }
    more.addEventListener('click',add); add();
  }
  fetch('/data/shows.json',{cache:'no-store'})
    .then(r=>{ if(!r.ok) throw new Error('Show feed unavailable');return r.json(); })
    .then(data=>{
      // Support the site's existing array and a possible {shows:[...]} export.
      const shows=Array.isArray(data)?data:(Array.isArray(data.shows)?data.shows:[]);
      sections.forEach(s=>renderSection(s,shows));
    })
    .catch(()=>sections.forEach(s=>{
      const target=s.querySelector('[data-show-results]');
      const more=s.querySelector('[data-show-more]');
      if(target){target.replaceChildren(make('p','blog-shows__status','Could not load live listings right now. Please check the main show listings or the venue’s own website.'));}
      if(more)more.hidden=true;
    }));
})();
