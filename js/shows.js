const path = window.location.pathname.toLowerCase();


const REGION_SLUG_LOOKUP = {
  "east-midlands": "East Midlands",
  "east-of-england": "East of England",
  "london": "London",
  "north-east": "North East",
  "north-west": "North West",
  "northern-ireland": "Northern Ireland",
  "scotland": "Scotland",
  "south-east": "South East",
  "south-west": "South West",
  "wales": "Wales",
  "west-midlands": "West Midlands",
  "yorkshire": "Yorkshire"
};
const CITY_REGION_LOOKUP = {
  "thurso": "Scotland",
  "wick": "Scotland",
  "aberdeen": "Scotland",
  "stornoway": "Scotland",
  "penzance": "South West",
  "helston": "South West",
  "scarborough": "Yorkshire",
  "hull": "Yorkshire",
  "newcastle upon tyne": "North East",
  "whitby": "Yorkshire",
  "sheffield": "Yorkshire",
  "gateshead": "North East",
  "york": "Yorkshire",
  "leeds": "Yorkshire",
  "middlesbrough": "North East",
  "sunderland": "North East",
  "grantham": "East Midlands",
  "manchester": "North West",
  "belfast": "Northern Ireland",
  "portrush": "Northern Ireland",
  "dukinfield": "North West",
  "leamington spa": "West Midlands",
  "port glasgow": "Scotland",
  "greenock": "Scotland",
  "londonderry": "Northern Ireland",
  "larne": "Northern Ireland",
  "edinburgh": "Scotland",
  "london": "London",
  "oxford": "South East",
  "folkestone": "South East",
  "kingston upon thames": "London",
  "omagh": "Northern Ireland",
  "ripon": "Yorkshire",
  "luton": "East of England",
  "bournemouth": "South West",
  "alnwick": "North East",
  "morpeth": "North East",
  "falmouth": "South West",
  "torquay": "South West",
  "plymouth": "South West",
  "redruth": "South West",
  "saint austell": "South West",
  "exeter": "South West",
  "holsworthy": "South West",
  "inverurie": "Scotland",
  "banchory": "Scotland",
  "peterhead": "Scotland",
  "ellon": "Scotland",
  "ramsgate": "South East",
  "margate": "South East",
  "dover": "South East",
  "deal": "South East",
  "broadstairs": "South East",
  "birchington": "South East",
  "sandwich": "South East",
  "canterbury": "South East",
  "herne bay": "South East",
  "whitstable": "South East",
  "hythe": "South East",
  "blyth": "North East",
  "horndean": "South East",
  "southampton": "South East",
  "portsmouth": "South East",
  "ringwood": "South West",
  "ferndown": "South West",
  "poole": "South West",
  "salisbury": "South West",
  "southsea": "South East",
  "fareham": "South East",
  "liss": "South East",
  "hayling island": "South East",
  "midhurst": "South East",
  "petworth": "South East",
  "bognor regis": "South East",
  "arundel": "South East",
  "chichester": "South East",
  "fordingbridge": "South East",
  "alresford": "South East",
  "gosport": "South East",
  "ventnor": "South East",
  "ryde": "South East",
  "winchester": "South East",
  "shanklin": "South East",
  "lymington": "South East",
  "newport": "Wales",
  "romsey": "South East",
  "wimborne": "South West",
  "sandown": "South East",
  "eastleigh": "South East",
  "haslemere": "South East",
  "new milton": "South East",
  "bordon": "South East",
  "hampshire": "South East",
  "blandford forum": "South West",
  "petersfield": "South East",
  "gillingham": "South West",
  "havant": "South East",
  "wareham": "South West",
  "newry": "Northern Ireland",
  "armagh": "Northern Ireland",
  "newcastle": "North East",
  "banbridge": "Northern Ireland",
  "downpatrick": "Northern Ireland",
  "waterlooville": "South East",
  "alton": "South East",
  "ballymena": "Northern Ireland",
  "ballymoney": "Northern Ireland",
  "coleraine": "Northern Ireland",
  "limavady": "Northern Ireland",
  "bangor": "Northern Ireland",
  "craigavon": "Northern Ireland",
  "newtownards": "Northern Ireland",
  "maghera": "Northern Ireland",
  "ballycastle": "Northern Ireland",
  "inverness": "Scotland",
  "muir of ord": "Scotland",
  "nairn": "Scotland",
  "elgin": "Scotland",
  "buckie": "Scotland",
  "strathpeffer": "Scotland",
  "orkney": "Scotland",
  "stromness": "Scotland",
  "newmarket": "East of England",
  "chesterfield": "East Midlands",
  "portree": "Scotland",
  "dungannon": "Northern Ireland",
  "newtownabbey": "Northern Ireland",
  "antrim": "Northern Ireland",
  "kirkwall": "Scotland",
  "carlisle": "North West",
  "dumfries": "Scotland",
  "wigton": "North West",
  "langholm": "Scotland",
  "glasgow": "Scotland",
  "south shields": "North East",
  "dunoon": "Scotland",
  "largs": "Scotland",
  "ayr": "Scotland",
  "gourock": "Scotland",
  "west kilbride": "Scotland",
  "saltcoats": "Scotland",
  "helensburgh": "Scotland",
  "troon": "Scotland",
  "kilmarnock": "Scotland",
  "prestwick": "Scotland",
  "strabane": "Northern Ireland",
  "enniskillen": "Northern Ireland",
  "bristol": "South West",
  "chester": "North West",
  "deeside": "Wales",
  "northwich": "North West",
  "oswestry": "West Midlands",
  "llangollen": "Wales",
  "shrewsbury": "West Midlands",
  "telford": "West Midlands",
  "wrexham": "Wales",
  "ellesmere port": "North West",
  "winsford": "North West",
  "market drayton": "West Midlands",
  "crewe": "North West",
  "rhyl": "Wales",
  "millom": "North West",
  "blackpool": "North West",
  "liverpool": "North West",
  "ulverston": "North West",
  "southport": "North West",
  "lancaster": "North West",
  "stoke-on-trent": "West Midlands",
  "stafford": "West Midlands",
  "lichfield": "West Midlands",
  "barrow-in-furness": "North West",
  "stockport": "North West",
  "cookstown": "Northern Ireland",
  "stone": "West Midlands",
  "mold": "Wales",
  "macclesfield": "North West",
  "denbigh": "Wales",
  "middlewich": "North West",
  "abergele": "Wales",
  "nottingham": "East Midlands",
  "lincoln": "East Midlands",
  "melton mowbray": "East Midlands",
  "spalding": "East Midlands",
  "southwell": "East Midlands",
  "boston": "East Midlands",
  "leicester": "East Midlands",
  "sandbach": "North West",
  "frodsham": "North West",
  "colwyn bay": "Wales",
  "congleton": "North West",
  "holywell": "Wales",
  "pant": "West Midlands",
  "nantwich": "North West",
  "poulton-le-fylde": "North West",
  "lytham saint annes": "North West",
  "ruthin": "Wales",
  "lockerbie": "Scotland",
  "staffordshire": "West Midlands",
  "ashby-de-la-zouch": "East Midlands",
  "derby": "East Midlands",
  "belper": "East Midlands",
  "newquay": "South West",
  "truro": "South West",
  "healeys": "South West",
  "neston": "North West",
  "tavistock": "South West",
  "launceston": "South West",
  "ivybridge": "South West",
  "penryn": "South West",
  "fowey": "South West",
  "bodmin": "South West",
  "thornton-cleveleys": "North West",
  "kingsbridge": "South West",
  "saltash": "South West",
  "lifto": "South West",
  "torpoint": "South West",
  "caernarfon": "Wales",
  "calstock": "South West",
  "salcombe": "South West",
  "coalville": "East Midlands",
  "skegness": "East Midlands",
  "fleetwood": "North West",
  "lancashire": "North West",
  "stamford": "East Midlands",
  "lisburn": "Northern Ireland",
  "ludlow": "West Midlands",
  "builth wells": "Wales",
  "bromyard": "West Midlands",
  "llandrindod wells": "Wales",
  "much wenlock": "West Midlands",
  "newtown": "Wales",
  "llanidloes": "Wales",
  "castle douglas": "Scotland",
  "stranraer": "Scotland",
  "cumnock": "Scotland",
  "maybole": "Scotland",
  "stourbridge": "West Midlands",
  "worcester": "West Midlands",
  "wolverhampton": "West Midlands",
  "bridgnorth": "West Midlands",
  "stourport-on-severn": "West Midlands",
  "worcestershire": "West Midlands",
  "brierley hill": "West Midlands",
  "machynlleth": "Wales",
  "kidderminster": "West Midlands",
  "bewdley": "West Midlands",
  "holywood": "Northern Ireland",
  "dudley": "West Midlands",
  "bath": "South West",
  "faringdon": "South East",
  "weston-super-mare": "South West",
  "clevedon": "South West",
  "newbury": "South East",
  "swindon": "South West",
  "bridgwater": "South West",
  "frome": "South West",
  "cheddar": "South West",
  "warminster": "South West",
  "andover": "South East",
  "burnham-on-sea": "South West",
  "devizes": "South West",
  "street": "South West",
  "pontypool": "Wales",
  "hungerford": "South East",
  "melksham": "South West",
  "corsham": "South West",
  "wantage": "South East",
  "wells": "South West",
  "glastonbury": "South West",
  "chippenham": "South West",
  "wedmore": "South West",
  "clydebank": "Scotland",
  "dursley": "South West",
  "rayleigh": "East of England",
  "alcester": "West Midlands",
  "cirencester": "South West",
  "cheltenham": "South West",
  "stratford-upon-avon": "West Midlands",
  "evesham": "West Midlands",
  "stonehouse": "South West",
  "bury saint edmunds": "East of England",
  "norwich": "East of England",
  "thetford": "East of England",
  "diss": "East of England",
  "witney": "South East",
  "chipping norton": "South East",
  "hereford": "West Midlands",
  "cwmbran": "Wales",
  "abergavenny": "Wales",
  "stirling": "Scotland",
  "falkirk": "Scotland",
  "malvern": "West Midlands",
  "gloucester": "South West",
  "banbury": "South East",
  "tewkesbury": "South West",
  "oban": "Scotland",
  "ross-on-wye": "West Midlands",
  "monmouth": "Wales",
  "crickhowell": "Wales",
  "abertillery": "Wales",
  "cambridge": "East of England",
  "king's lynn": "East of England",
  "southwold": "East of England",
  "ely": "East of England",
  "lowestoft": "East of England",
  "moreton-in-marsh": "South West",
  "abingdon": "South East",
  "chepstow": "Wales",
  "warwick": "West Midlands",
  "teignmouth": "South West",
  "brixham": "South West",
  "dartmouth": "South West",
  "paignton": "South West",
  "weymouth": "South West",
  "budleigh salterton": "South West",
  "newton abbot": "South West",
  "stowmarket": "East of England",
  "great yarmouth": "East of England",
  "saxmundham": "East of England",
  "attleborough": "East of England",
  "beccles": "East of England",
  "wallington": "London",
  "milford haven": "Wales",
  "narberth": "Wales",
  "cardigan": "Wales",
  "ipswich": "East of England",
  "woolpit": "East of England",
  "aldeburgh": "East of England",
  "stroud": "South West",
  "swansea": "Wales",
  "ilfracombe": "South West",
  "aviemore": "Scotland",
  "swaffham": "East of England",
  "stapleford": "East Midlands",
  "memorial": "South East",
  "galashiels": "Scotland",
  "biggar": "Scotland",
  "livingston": "Scotland",
  "dereham": "East of England",
  "fort william": "Scotland",
  "hawick": "Scotland",
  "carluke": "Scotland",
  "birmingham": "West Midlands",
  "newcastle-under-lyme": "West Midlands"
};

function normaliseSlug(value){
  return String(value || '')
    .toLowerCase()
    .replace(/%20/g, '-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getRegionFromPath(){
  const parts = path.split('/').filter(Boolean);
  const last = normaliseSlug((parts[parts.length - 1] || '').replace(/\.html$/, ''));
  return REGION_SLUG_LOOKUP[last] || null;
}

function getShowRegion(show){
  const explicit = String(show.state || show.region || '').trim();
  if (explicit) return explicit;
  const city = String(show.city || '').trim().toLowerCase();
  return CITY_REGION_LOOKUP[city] || '';
}

function matchesLocation(show){
  if (cityFilter) return show.city === cityFilter;
  if (regionFilter) return getShowRegion(show) === regionFilter;
  return true;
}

function clubMatchesLocation(club){
  if (cityFilter) return club.city === cityFilter;
  if (regionFilter) return getShowRegion(club) === regionFilter;
  return true;
}

let cityFilter = null;
if (path.includes('/comedy-shows/london')) cityFilter = 'London';
if (path.includes('/comedy-shows/manchester')) cityFilter = 'Manchester';
if (path.includes('/comedy-shows/leeds')) cityFilter = 'Leeds';
if (path.includes('/comedy-shows/birmingham')) cityFilter = 'Birmingham';
if (path.includes('/comedy-shows/bristol')) cityFilter = 'Bristol';

let regionFilter = cityFilter ? null : getRegionFromPath();

const PER_PAGE = 12;
const DEFAULT_INITIAL_SHOWS = (cityFilter || regionFilter) ? 8 : 20;

let currentIndex = 0;
let shows = [];
let activeFilter = 'all';
let activeSearch = '';
let venueCounts = {};

const venueDescriptions = {
  'Top Secret Comedy Club': `One of London's busiest stand-up venues, hosting professional comedians and Edinburgh Fringe previews throughout the year.`,
  'Angel Comedy': 'A legendary free-entry comedy venue known for discovering new talent and hosting TV comedians.',
  'Comedy Store': `The UK's most famous comedy club and home of The Comedy Store Players improv show.`,
  'The Comedy Store': `The UK's most famous comedy club and home of The Comedy Store Players improv show.`,
  'Frog & Bucket': `One of Manchester's longest-running comedy clubs, famous for its weekly Beat The Frog new act competition.`,
  'The Comedy Store Manchester': 'Hosts major touring comedians and regular weekend showcase lineups.',
  'Lions Den': 'An intimate city-centre venue featuring independent comedy nights and touring acts.',
  'Lions Den Manchester': 'An intimate city-centre venue featuring independent comedy nights and touring acts.',
  'Glee Club': `Birmingham's best-known comedy venue featuring household names and rising stars every week.`,
  'Just The Tonic': 'Popular for affordable comedy nights and mixed-bill stand-up showcases.',
  'The Old Joint Stock': 'A characterful pub theatre combining comedy, live entertainment and food in the city centre.',
  'The Comedy Box': 'Regularly attracts nationally recognised comedians and Edinburgh Fringe previews.',
  'Smoke & Mirrors': 'Combines close-up magic, comedy and cabaret in a unique venue setting.',
  'The Wardrobe Theatre': 'Known for alternative comedy, sketch shows and creative live performances.',
  'The HiFi Club': `One of the North's most established comedy venues with weekly professional stand-up lineups.`,
  'Comedy Club at HIFI': `One of the North's most established comedy venues with weekly professional stand-up lineups.`,
  'The Wardrobe': 'Hosts comedy, live music and touring performances in a relaxed city-centre setting.',
  'Seven Arts': 'A popular venue for fringe comedy, work-in-progress shows and local talent.'
};

function getVenueDescription(show){
  const venue = String(show.venue || '').trim();
  const city = String(show.city || '').trim();
  return venueDescriptions[venue] || `${city} comedy venue with upcoming listings on UK Comedy Map. Check this venue for regular stand-up nights, touring acts and local comedy events.`;
}


function escapeHtml(value){
  return String(value || '').replace(/[&<>"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[char]));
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


// Venue imagery is a fallback, never a replacement for a valid event poster.
const UKCM_VENUE_IMAGE_RULES = [
  ["leeds","glee club","https://www.beyondthejoke.co.uk/sites/default/files/the_glee_leeds_opens_this_month.jpg"],
  ["bristol","bristol improv theatre","https://365bristol.com/userfiles/news/n_14408-1.jpg"],
  ["birmingham","white lion,? sutton coldfield","https://cdn.thefork.com/tf-lab/image/upload/w_1080%2Cc_fill%2Cq_auto%2Cf_auto/restaurant/9822f7e1-8119-4012-a8a0-47994ccb4f67/aa354b98-0f76-4c72-a853-c54c8a5afdee.jpg"],
  ["sutton coldfield","white lion","https://cdn.thefork.com/tf-lab/image/upload/w_1080%2Cc_fill%2Cq_auto%2Cf_auto/restaurant/9822f7e1-8119-4012-a8a0-47994ccb4f67/aa354b98-0f76-4c72-a853-c54c8a5afdee.jpg"],
  ["manchester","creatures comedy|creatures of the night","/images/venues/creatures-comedy-manchester-1.webp"],["manchester","frog (?:and|&) bucket","/images/venues/frog-and-bucket.jpg"],["manchester","xs malarkey","/images/venues/xs-malarkey.jpg"],["manchester","comedy store","/images/venues/comedy-store-manchester.jpg"],["manchester","laughienda","/images/venues/laughienda.jpg"],["manchester","stage (?:and|&) radio","/images/venues/stage-radio.jpg"],["manchester","fitzgerald","/images/venues/fitzgerald.jpg"],["liverpool","hot water|blackstock market","/images/venues/hot-water.jpg"],["london","(?:top secret.*(?:170a? drury|drury lane)|170a? drury lane)","https://static.designmynight.com/uploads/2015/03/tscc2-optimised.jpg"],["london","(?:top secret.*23 kingsway|23 kingsway)","https://eventsforlondon.co.uk/wp-content/uploads/2025/01/6ea10f59-ed56-4104-b12c-9190f2f65b7a-1536x864.jpg"],["london","the comedy store|^comedy store","https://d32gdelsrn6r8o.cloudfront.net/images/130-4083406-ian-stone-web1-cs-rsc4702.jpg"],["london","bill murray","https://dice-media.imgix.net/attachments/2025-04-21/b4ddb4ff-4bb2-4ea3-ac22-a1dec1acdd36.jpg?rect=0%2C0%2C768%2C768&w=768"],["leeds","(?:hi\\s*fi|hifi) club","https://thehificlub.co.uk/wp-content/uploads/2023/05/15-10-16-Comedy-33-scaled.jpg"],["leeds","the wardrobe|^wardrobe","https://www.thewardrobe.co.uk/wp-content/uploads/2023/02/Venue-23--600x400.jpg"],["birmingham","glee","https://www.glee.co.uk/wp-content/uploads/bb-plugin/cache/Glee_Club_-Main_Room_Stage-Front-on-with-seatingJack-Spicer-Adams-2014-panorama-322245a30c7177552d35bfee72a75293-5c7fde46e7860.jpg"],["bristol","the gaffe|gaffe comedy","https://images.squarespace-cdn.com/content/v1/67bc87b3707d89220a331720/db0cd2f7-f29f-4f50-812b-32c111629429/BristolComedyFestival2026-14.jpg?format=750w"],["bristol","hen (?:and|&) chicken|comedy box","https://www.thecomedybox.co.uk/site/files/Hen%20Studio%20-%20pre-show.jpg"]];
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

function cleanImage(image){
  const value = String(image || '').trim();
  if (!value) return '/images/default-comedy.jpg';
  if (value.startsWith('http') || value.startsWith('data:image')) return value;
  const match = value.match(/https?:\/\/[^'"} ]+/);
  return match ? match[0] : '/images/default-comedy.jpg';
}

function isFutureOrToday(dateString){
  if(!dateString) return false;
  const dateOnly = String(dateString).split('T')[0];
  const eventDate = new Date(dateOnly);
  if (Number.isNaN(eventDate.getTime())) return false;
  const today = new Date();
  today.setHours(0,0,0,0);
  eventDate.setHours(0,0,0,0);
  return eventDate >= today;
}

function isWeekend(dateString){
  const date = new Date(String(dateString || '').split('T')[0]);
  if (Number.isNaN(date.getTime())) return false;
  return [0,5,6].includes(date.getDay());
}

function isOpenMic(show){
  return show.open_mic === true || show.open_mic === 'true' ||
    /^(open[ _-]?mic|new acts?)$/i.test(String(show.type || '').trim());
}
function isCheapShow(show){
  if(show.recurring) return false; // No audience price supplied for recurring opportunities.
  const text = `${show.comedian || ''} ${show.venue || ''} ${show.tickets || ''} ${show.type || ''}`.toLowerCase();
  return text.includes('free') || text.includes('cheap') || text.includes('pay what') || text.includes('£0') || text.includes('student');
}

function isPopularShow(show){
  return (venueCounts[show.venue] || 0) > 1;
}

function filterShows(){
  let output = shows.slice();
  if (activeSearch) {
    output = output.filter(show => `${show.comedian || ''} ${show.venue || ''} ${show.city || ''} ${show.state || ''} ${show.date || ''} ${show.schedule || ''} ${show.booking_method || ''}`.toLowerCase().includes(activeSearch));
  }
  if (activeFilter === 'open-mic') output = output.filter(isOpenMic);
  if (activeFilter === 'featured') output = output.filter(show => show.premium || show.featured || show.type === 'tour');
  if (activeFilter === 'popular') output = output.filter(isPopularShow);
  if (activeFilter === 'weekend') output = output.filter(show => isWeekend(show.date));
  if (activeFilter === 'cheap') output = output.filter(isCheapShow);
  return output;
}

function updateResults(){
  const filtered = filterShows();
  currentIndex = Math.min(DEFAULT_INITIAL_SHOWS, filtered.length);
  renderShows(filtered.slice(0, currentIndex));
  updateLoadButton(filtered.length);
}

Promise.all([
  fetch('/data/clubs.json').then(r => r.ok ? r.json() : [] ).catch(() => []),
  fetch('/data/shows.json').then(r => r.json()),
  fetch('/data/recurring-open-mics.json').then(r => r.ok ? r.json() : []).catch(() => [])
])
.then(([clubs, showsData, recurringData]) => {
  const container = document.getElementById('shows');
  if(!container) return;

  const premium = (clubs || [])
    .filter(c => c.premium === true)
    .filter(clubMatchesLocation)
    .slice(0,4)
    .map(c => ({
      comedian: c.name,
      venue: c.venue || c.name,
      city: c.city,
      date: c.schedule || 'Featured',
      tickets: c.tickets || c.website || '#',
      image: c.image,
      premium: true,
      featured: true
    }));

  const filteredShows = (showsData || [])
    .filter(matchesLocation)
    .filter(show => show.comedian && show.venue && isFutureOrToday(show.date))
    .sort((a,b) => new Date(a.date) - new Date(b.date));

  const recurringShows = (Array.isArray(recurringData) ? recurringData : [])
    .filter(show => show.recurring === true && isOpenMic(show) && show.booking_url)
    .filter(matchesLocation);
  // Recurring opportunities are undated: never fabricate a dated performance.
  shows = [...premium, ...filteredShows, ...recurringShows];
  venueCounts = shows.reduce((acc, show) => {
    if(show.venue) acc[show.venue] = (acc[show.venue] || 0) + 1;
    return acc;
  }, {});

  renderVenueCards(shows.filter(show => !show.recurring));

  if(!shows.length){
    container.innerHTML = '<div class="empty-state">Could not load show listings.</div>';
    updateLoadButton(0);
    return;
  }

  updateResults();
  renderCitySpotlights(filteredShows);
})
.catch(() => {
  const container = document.getElementById('shows');
  if(container){
    container.innerHTML = '<div class="empty-state">Could not load show listings.</div>';
  }
});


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

function renderShows(items){
  const container = document.getElementById('shows');
  if(!container) return;
  container.innerHTML = '';

  if(!items.length){
    container.innerHTML = '<div class="empty-state">No matching shows found. Try another filter.</div>';
    return;
  }

  items.forEach(show => {
    const card = document.createElement('article');
    card.className = 'show-card';
    const title = String(show.comedian || 'Comedy show');
    const safeTitle = title.length > 80 ? title.substring(0,80) + '…' : title;
    const dateLabel = show.recurring ? show.schedule : show.premium ? show.date : new Date(show.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

    const priceLabel = displayTicketPrice(show.price ?? show.ticket_price ?? show.cost);
    const recurringLink = show.recurring && /^(https?:\/\/|mailto:)/i.test(show.booking_url || '') ? show.booking_url : '';
    const cardLink = show.recurring ? recurringLink : show.tickets || '#';

    card.innerHTML = `
      <div class="show-image">
        <img src="${escapeHtml(ukcmSelectImage(show))}" loading="lazy" data-venue-fallback="${escapeHtml(ukcmVenueFallback(show))}" onerror="ukcmImageError(this,this.dataset.venueFallback)" alt="${escapeHtml(title)}">
      </div>
      <div class="show-card-content">
        <h3>${escapeHtml(safeTitle)}</h3>
        <p class="venue">${escapeHtml(show.venue)}</p>
        <p class="meta">📍 ${escapeHtml(show.city)}</p>
        <p class="meta">📅 ${escapeHtml(dateLabel)}</p>
        ${priceLabel ? `<p class="meta show-price">Price: ${escapeHtml(priceLabel)}</p>` : ''}
        ${show.recurring ? `<p class="meta"><strong>Recurring open mic</strong> · Confirm date with organiser</p><p class="meta">${escapeHtml(show.booking_method || "")}</p>${show.location_note ? `<p class="meta">${escapeHtml(show.location_note)}</p>` : ""}` : ""}
        ${cardLink ? `<a class="ticket-btn" href="${escapeHtml(cardLink)}" ${cardLink.startsWith("mailto:") ? "" : 'target="_blank" rel="noopener noreferrer"'}>${show.recurring ? "Booking / organiser info" : "Tickets"}</a>` : ""}
      </div>`;
    if (!show.recurring) ukcmBindTicketClick(card.querySelector('.ticket-btn'), show);
    container.appendChild(card);
  });
}

function renderVenueCards(allShows){
  const venueContainer = document.getElementById('venueCards');
  if(!venueContainer) return;
  const byVenue = new Map();
  allShows.forEach(show => {
    if(!show.venue || byVenue.has(show.venue)) return;
    byVenue.set(show.venue, show);
  });

  const venues = Array.from(byVenue.values()).slice(0, 6);
  if(!venues.length){
    venueContainer.innerHTML = '<div class="empty-state">Venue guide coming soon.</div>';
    return;
  }

  venueContainer.innerHTML = venues.map(show => `
    <article class="venue-card">
      <div class="venue-thumb"><img src="${escapeHtml(ukcmSelectImage(show))}" loading="lazy" data-venue-fallback="${escapeHtml(ukcmVenueFallback(show))}" onerror="ukcmImageError(this,this.dataset.venueFallback)" alt="${escapeHtml(show.venue)}"></div>
      <div class="venue-card-content">
        <h3>${escapeHtml(show.venue)}</h3>
        <p>${escapeHtml(getVenueDescription(show))}</p>
        <a href="#shows">See shows</a>
      </div>
    </article>
  `).join('');
}

function updateLoadButton(total){
  const loadBtn = document.getElementById('loadMoreBtn');
  if(!loadBtn) return;
  loadBtn.style.setProperty('display', currentIndex >= total ? 'none' : 'inline-flex', 'important');
}

document.getElementById('loadMoreBtn')?.addEventListener('click', () => {
  const filtered = filterShows();
  currentIndex = Math.min(currentIndex + PER_PAGE, filtered.length);
  renderShows(filtered.slice(0, currentIndex));
  updateLoadButton(filtered.length);
});

document.addEventListener('DOMContentLoaded', function () {
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('mainNav');
  if (hamburger && nav) {
    hamburger.addEventListener('click', function () {
      nav.classList.toggle('nav-open');
    });
  }

  const searchInput = document.getElementById('showSearch');
  if(searchInput){
    searchInput.addEventListener('input', e => {
      activeSearch = e.target.value.trim().toLowerCase();
      updateResults();
    });
  }

  const cheapButton = document.querySelector('[data-show-filter="cheap"]');
  if (cheapButton) {
    cheapButton.textContent = 'Cheap / Free';
    if (!document.querySelector('[data-show-filter="open-mic"]')) {
      const openMicButton = cheapButton.cloneNode(false);
      openMicButton.dataset.showFilter = 'open-mic';
      openMicButton.classList.remove('active');
      openMicButton.textContent = 'Open Mic';
      cheapButton.after(openMicButton);
    }
  }
  document.querySelectorAll('[data-show-filter]').forEach(button => {
    button.addEventListener('click', () => {
      activeFilter = button.dataset.showFilter || 'all';
      document.querySelectorAll('[data-show-filter]').forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');
      updateResults();
    });
  });
});

// Curated portraits and bios. Dates and links always come from the local show feed.
function renderCitySpotlights(upcoming) {
  const venueSection = document.getElementById('venueCards')?.closest('section');
  if (!venueSection || !cityFilter || !document.body.classList.contains('city-layout') ||
      !['/comedy-shows/' + cityFilter.toLowerCase(), '/comedy-shows/' + cityFilter.toLowerCase() + '.html'].includes(path.replace(/\/$/, ''))) return;
  const profiles = [
    ["Alun Cochrane","Observational","Cochrane takes small, everyday irritations and follows them to wonderfully daft conclusions.","https://www.aluncochrane.co.uk/wp-content/themes/summer/images/Alun-Cochrane-main.jpg"],
    ["Joey Avery","Improvised stand-up","The New York comic switches between off-the-cuff exchanges and tightly written routines.","https://www.thewardrobe.co.uk/wp-content/uploads/2026/11/Joey-Avery-image-2048x1285.webp"],
    ["Geoff Norcott","New material","Norcott brings a political comic’s eye to everyday arguments, from family life to the news.","https://www.thewardrobe.co.uk/wp-content/uploads/2026/07/image001.webp"],
    ["Tom Houghton","Autobiographical","Houghton contrasts his years living in a palace with the realities of middle age and living alone.","https://www.thewardrobe.co.uk/wp-content/uploads/2026/10/sHERO-IMAGE-copy-Large-copy.webp"],
    ["Harriet Kemsley","Personal stories","The Last One Laughing UK comic turns the chaos of dating and the unexpected perils of things going well into stand-up.","https://www.thewardrobe.co.uk/wp-content/uploads/2025/10/Harriet-Kemsley.webp"],
    ["Ray O’Leary","Deadpan","The grey-suited Taskmaster NZ regular delivers even his most ridiculous ideas with a straight face.","https://www.thewardrobe.co.uk/wp-content/uploads/2026/10/image003-3.webp"],
    ["Dan Tiernan","Surreal stand-up","Tiernan brings a pocketful of magic rocks to Quartz and All. A pick for fans of offbeat stand-up.","https://www.thewardrobe.co.uk/wp-content/uploads/2026/07/Dan-Ternan-2027-image.webp"],
    ["Andrew Bird","Observational","Bird’s worries run from world affairs to finding a free parking space, with family life somewhere in between.","https://www.thewardrobe.co.uk/wp-content/uploads/2026/02/Andrew-Bird-image-2048x1365.webp"],
    ["Spencer Jones","Visual comedy","Jones mixes characters, songs and sight gags. A good pick if you like your comedy physical.","https://www.thewardrobe.co.uk/wp-content/uploads/2026/11/Spencer-Jones-1920x1080-.webp"],
    ["Ahir Shah","Political stand-up","Shah moves between big political questions and personal stories. His show Ends won the Edinburgh Comedy Award.","https://www.thewardrobe.co.uk/wp-content/uploads/2026/02/Ahir-Shah.webp"],
    ["Kae Kurd","Family stories","Kurd looks at growing up from the other side, as a new dad trying to set an example.","https://www.thewardrobe.co.uk/wp-content/uploads/2026/11/Kae-Kurd-2027-Square-2048x1172.webp"],
    ["Dave Twentyman","Observational","Twentyman finds the funny side of getting older, right down to holding your phone at arm’s length to read a text.","https://thecomedyclub.co.uk/comedian_images/_comedianProfile/Dave-Twentyman.jpg"],
    ["Valeria Vulpe","Dry humour","A former Google data scientist, Vulpe brings a deadpan delivery to her search for a better life.","https://comedy-store.transforms.svdcdn.com/production/images/DSCF0607-Edit.jpg?w=1500&h=1500&auto=compress%2Cformat&fit=crop&dm=1793883435&s=1bff39f039b6c98675ca715f61c13c77"],
    ["Dom Hatton-Woods","New material","The Bov Boys comic shares the stage with guest acts before trying out fresh material of his own.","https://skiddle.imgix.net/0/8/6/2467053_cc011ea1_dominic-hatton-woods-creatures-tour-show_1024.jpg?auto=format%2Ccompress&h=520&w=auto"],
    ["Ben Albert","Stand-up","The Canadian comic brings the quick wit he’s taken to Kill Tony and Toronto’s Just for Laughs to the club stage.","https://static.wixstatic.com/media/c97847_3c6043ad6f2e42688d6992e1e247c4c8~mv2.png/v1/fill/w_451,h_439,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/Screenshot%202026-08-05%20at%207_42_36%E2%80%AFPM%20-%20Ahmar%20Khan.png"],
    ["Sean Collins","Observational","The Canadian stand-up takes a laid-back look at everyday absurdities after three decades on the comedy circuit.","https://thetopsecretcomedyclub.co.uk/wp-content/uploads/2019/02/Sean-Collins-Stand-Up-Top-Secret-Comedy-Club-Covent-Garden-Leicester-Square-Soho-London-99-Club-.png"],
    ["Sandro Ford","Storytelling","Ford’s stories take you down the pub to meet the regulars, share a few bad decisions and face the morning after.","https://skiddle.imgix.net/3/5/d/2301729_6a34f261_sandro-ford-lager-than-life-creatures-tour-show_1024.jpg?auto=format%2Ccompress&h=520&w=auto"],
    ["Alex Kitson","High-energy stand-up","Kitson races through a new hour in the making. A good pick if you enjoy watching a comic figure out a joke in front of a crowd.","https://res.cloudinary.com/craic/image/upload/c_fill,g_auto,w_1200,h_630,q_auto,f_jpg/v1719357139/d78a68dd-ec23-43d8-82b0-bcd8c072dd7a/9a2a1510-1e89-4758-8a51-866dcbd00f87.png"],
    ["Suki Webster","Improvisation","Webster turns audience suggestions into scenes, stories and songs with fellow improviser Paul Merton.","https://comedy-store.transforms.svdcdn.com/production/images/Comedians/Suki-Webster-2025-square.png?w=1500&h=1500&auto=compress%2Cformat&fit=crop&dm=1761605689&s=cb4b379b2426c7b7703a466ea3b6bfcc"],
    ["Tommy Sandhu","Crowd work","Sandhu hands the audience a say in where the show goes. A good pick if you fancy chatting to the person on stage.","https://ik.imagekit.io/glee/performers/tommy%20sandhu%202025%20440.jpg-gk94ph%20.%20jpg?i=0"],
    ["Laura Newman","Stand-up","After building a following online, Newman takes her comedy from the small screen to the stage with her debut show, Ark At She.","https://ik.imagekit.io/glee/performers/laura%20newman%20%202027%20440.jpg-2qtnnu%20.%20jpg?i=0"],
    ["Phil Nichol","High-energy stand-up","The Edinburgh Comedy Award winner brings a performer’s flair for the unexpected to his stand-up sets.","https://thecomedyclub.co.uk/comedian_images/_comedianProfile/49963/Phil-Nichol-New.jpg"]
  ];
  const normal = value => String(value).toLowerCase().replace(/[’‘]/g,"'").replace(/[–—]/g,'-').replace(/\s+/g,' ');
  const today = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/London'}).format(new Date());
  const dateFormat = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'Europe/London'});
  const section = document.createElement('section');
  section.className = 'section city-spotlights';
  section.id = 'coming-up';
  const heading = document.createElement('h2');
  heading.textContent = 'Coming up in ' + cityFilter;
  const grid = document.createElement('div');
  grid.className = 'spotlight-grid';
  section.append(heading,grid);
  const seen = new Set();
  for (const show of upcoming) {
    if (seen.size === 3) break;
    if (show.recurring || show.city !== cityFilter || String(show.date).slice(0,10) <= today ||
        !/^https?:\/\//i.test(show.tickets || '') || /\bcancelled\b/i.test(show.comedian)) continue;
    const title = normal(show.comedian);
    const profile = profiles.find(([name]) => !seen.has(name) && title.includes(normal(name)));
    if (!profile) continue;
    const [name,style,bio,photo] = profile;
    seen.add(name);
    const card = document.createElement('a');
    card.className = 'artist-spotlight';
    card.href = show.tickets;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    const date = dateFormat.format(new Date(show.date));
    card.innerHTML = `<img loading="lazy" decoding="async" alt="" src="${escapeHtml(photo)}">
      <small>${escapeHtml(style)}</small><h3>${escapeHtml(name)}</h3>
      <p>${escapeHtml(bio)}</p>
      <span>${date} · ${escapeHtml(show.venue)}</span>`;
    const portrait = card.querySelector('img');
    portrait.onerror = () => portrait.remove();
    if (name === 'Valeria Vulpe') portrait.style.objectPosition = 'center top';
    ukcmBindTicketClick(card, show);
    grid.append(card);
  }
  if (seen.size) venueSection.before(section);
}
