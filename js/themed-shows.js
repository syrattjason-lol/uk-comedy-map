(() => {
  "use strict";

  const root = document.querySelector("[data-themed-shows]");
  if (!root) return;

  const mode = (root.dataset.filterMode || "all").toLowerCase();
  const city = normalise(root.dataset.filterCity || "");
  const venueTerms = splitTerms(root.dataset.filterVenue || "");
  const configuredLimit = Number(root.dataset.showLimit || 24);
  const limit = configuredLimit === 0 ? Infinity : configuredLimit;
  const isOpenMicMode = mode === "open-mic" || mode === "openmic";
  const feedUrl = root.dataset.feedUrl || "/data/shows.json";
  const emptyText = root.dataset.emptyText || "No matching upcoming shows are available at the moment.";

  const grid = root.querySelector(".themed-show-grid");
  const status = root.querySelector(".themed-show-status");
  const moreButton = root.querySelector(".themed-load-more");
  let matches = [];
  let filtered = [];
  let visible = Math.min(12, limit);
  const controls = root.querySelector(".om-controls");
  const search = root.querySelector("#om-search");
  const dayFilter = root.querySelector("#om-day");
  const frequencyFilter = root.querySelector("#om-frequency");
  const reset = root.querySelector("#om-reset");
  const includeNearby = root.dataset.includeNearbyRecurring === "true";

  function normalise(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/&amp;/g, "&")
      .replace(/[’‘]/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  }

  function splitTerms(value) {
    return String(value || "")
      .split("|")
      .map(normalise)
      .filter(Boolean);
  }

  function textFor(show) {
    return normalise([
      show.comedian, show.title, show.name, show.event,
      show.venue, show.city, show.state, show.region,
      show.category, show.type, show.description,
      show.price, show.cost, show.tags, show.source
    ].filter(Boolean).join(" "));
  }

  function parsePrice(show) {
    const raw = normalise(show.price || show.cost || show.ticket_price || "");
    if (!raw) return null;
    if (/\bfree\b|£\s*0(?:\.00)?\b|0\s*gbp\b/.test(raw)) return 0;
    const match = raw.match(/£\s*(\d+(?:\.\d{1,2})?)/);
    return match ? Number(match[1]) : null;
  }

  function parseDate(show) {
    const raw = show.date || show.start_date || show.datetime || show.start || "";
    const parsed = new Date(raw);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  function isUpcoming(show) {
    if (show.recurring === true) return isOpenMicMode;
    const date = parseDate(show);
    if (!date) return true;
    const today = new Date();
    today.setHours(0,0,0,0);
    return date >= today;
  }

  function isWeekend(show) {
    const date = parseDate(show);
    if (!date) return false;
    const now = new Date();
    now.setHours(0,0,0,0);
    const day = now.getDay();
    const daysUntilFriday = (5 - day + 7) % 7;
    const friday = new Date(now);
    friday.setDate(now.getDate() + daysUntilFriday);
    const sunday = new Date(friday);
    sunday.setDate(friday.getDate() + 2);
    sunday.setHours(23,59,59,999);
    return date >= friday && date <= sunday;
  }

  function cityMatches(show) {
    if (!city) return true;
    return show.recurring === true ? (normalise(show.city) === city || (includeNearby && city === "london" && normalise(show.city) === "hitchin")) :
           normalise(show.city || show.location || "").includes(city) || textFor(show).includes(city);
  }

  function venueMatches(show) {
    if (!venueTerms.length) return true;
    const venue = normalise(show.venue || "");
    const all = textFor(show);
    return venueTerms.some(term => venue.includes(term) || all.includes(term));
  }

  function modeMatches(show) {
    const text = textFor(show);
    const price = parsePrice(show);

    switch (mode) {
      case "free":
        return price === 0 ||
          /\bfree entry\b|\bfree comedy\b|\bpay what you want\b|\bpay-what-you-want\b|\bdonation\b/.test(text);

      case "open-mic":
      case "openmic":
        return show.open_mic === true || show.open_mic === "true" || /^(open[ _-]?mic|new acts?)$/i.test(String(show.type || "").trim());

      case "weekend":
        return isWeekend(show);

      case "festival":
      case "festivals":
        return /\bfestival\b|\bfringe\b/.test(text);

      case "tour":
      case "touring":
        return /\btour\b|\btouring\b|\btheatre\b|\barena\b|\blive at\b/.test(text) &&
               !/\bopen mic\b|\bnew material\b/.test(text);

      case "famous-clubs":
        return [
          "the comedy store", "comedy store",
          "frog & bucket", "frog and bucket",
          "top secret comedy club", "top secret",
          "angel comedy", "backyard comedy club",
          "komedia", "the glee", "glee club",
          "hot water comedy club", "monkey barrel",
          "just the tonic", "pleasance"
        ].some(term => text.includes(term));

      case "cities":
        return Boolean(show.city) && isUpcoming(show);

      case "venue":
      case "venue-auto":
        return venueMatches(show);

      case "all":
      default:
        return true;
    }
  }

  function matchesFilter(show) {
    return isUpcoming(show) &&
      cityMatches(show) &&
      venueMatches(show) &&
      modeMatches(show);
  }

  function escapeHtml(value) {
    return String(value || "").replace(/[&<>"']/g, char => ({
      "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;"
    })[char]);
  }

  function formatDate(show) {
    const date = parseDate(show);
    if (!date) return escapeHtml(show.date || "");
    return new Intl.DateTimeFormat("en-GB", {
      weekday: "short", day: "numeric", month: "short", year: "numeric"
    }).format(date);
  }

  function imageFor(show) {
    return show.image || show.image_url || show.poster || show.thumbnail || "/images/comedy-placeholder.jpg";
  }

  function ticketFor(show) {
    if (show.recurring === true) return /^(https?:\/\/|mailto:)/i.test(show.booking_url || "") ? show.booking_url : "";
    return show.tickets || show.ticket_url || show.url || show.link || "#";
  }

  function titleFor(show) {
    return show.comedian || show.title || show.name || show.event || "Comedy show";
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

  function renderCard(show) {
    const title = escapeHtml(titleFor(show));
    const venue = escapeHtml(show.venue || "");
    const location = escapeHtml([...new Set([show.city, show.state].filter(Boolean))].join(", "));
    const date = show.recurring === true ? escapeHtml(show.schedule || 'Schedule varies') : formatDate(show);
    const time = escapeHtml(show.time || show.start_time || "");
    const price = escapeHtml(displayTicketPrice(show.price ?? show.cost ?? show.ticket_price));
    const rawTicket = ticketFor(show);
    const ticket = escapeHtml(rawTicket);
    const image = escapeHtml(imageFor(show));

    return `
      <article class="show-card themed-show-card">
        <img class="show-image" src="${image}" alt="${title}" loading="lazy"
             onerror="this.onerror=null;this.src='/images/comedy-placeholder.jpg';">
        <div class="show-card-content">
          <h3>${title}</h3>
          ${venue ? `<p class="show-venue"><strong>${venue}</strong></p>` : ""}
          ${location ? `<p>${location}</p>` : ""}
          ${date ? `<p>${date}${time ? ` · ${time}` : ""}</p>` : ""}
          ${price ? `<p class="show-price">${price}</p>` : ""}
          ${show.recurring === true ? `<p><strong>Recurring open mic</strong> · Confirm date with organiser</p><p>${escapeHtml(show.booking_method || "")}</p>${show.location_note ? `<p>${escapeHtml(show.location_note)}</p>` : ""}` : ""}
          ${ticket ? `<a class="ticket-btn" href="${ticket}" ${rawTicket.startsWith("mailto:") ? "" : 'target="_blank" rel="noopener noreferrer"'}>${show.recurring === true ? "Booking / organiser info" : "View tickets"}</a>` : ""}
        </div>
      </article>`;
  }

  function render() {
    const shown = filtered.slice(0, Math.min(visible, limit));
    grid.innerHTML = shown.map(renderCard).join("");
    grid.querySelectorAll("article.themed-show-card").forEach((card, index) => {
      if (shown[index] && shown[index].recurring !== true) ukcmBindTicketClick(card.querySelector("a.ticket-btn"), shown[index]);
    });

    if (controls) {
      const nearby = filtered.filter(show => show.recurring === true && city && normalise(show.city) !== city).length;
      status.textContent = filtered.length + " of " + matches.length + " listings" + (nearby ? " (including " + nearby + " outside London)" : "") + (filtered.length ? " · Showing " + shown.length : " · No matching gigs");
      status.hidden = false;
      if (!filtered.length) grid.innerHTML = '<p class="themed-empty">No gigs match these filters. Try another day or search term.</p>';
    } else if (!filtered.length) {
      status.textContent = emptyText;
      status.hidden = false;
    } else {
      const dated = filtered.filter(show => show.recurring !== true).length;
      const recurring = filtered.length - dated;
      status.textContent = recurring ? `${dated} dated shows · ${recurring} recurring open mic opportunities` : `${dated} matching upcoming ${dated === 1 ? "show" : "shows"}`;
      status.hidden = false;
    }

    moreButton.hidden = shown.length >= Math.min(filtered.length, limit);
  }

  function applyCardFilters() {
    const searchable = value => normalise(value).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const words = searchable(search?.value || "").split(/\s+/).filter(Boolean);
    const day = dayFilter?.value || "";
    const frequency = frequencyFilter?.value || "";
    const weekdayNames = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
    filtered = matches.filter(show => {
      const haystack = searchable([textFor(show), show.schedule, show.booking_method, show.frequency, show.location_note].filter(Boolean).join(" "));
      if (!words.every(word => haystack.includes(word))) return false;
      const dated = parseDate(show);
      const days = show.recurring === true ? (Array.isArray(show.days) ? show.days.map(normalise) : ["varies"]) : dated ? [weekdayNames[dated.getUTCDay()]] : [];
      if (day && !days.includes(day)) return false;
      if (frequency && normalise(show.frequency) !== frequency) return false;
      return true;
    });
    visible = Math.min(12, limit);
    render();
  }

  if (controls) {
    search?.addEventListener("input", applyCardFilters);
    dayFilter?.addEventListener("change", applyCardFilters);
    frequencyFilter?.addEventListener("change", applyCardFilters);
    reset?.addEventListener("click", () => {
      if (search) search.value = "";
      if (dayFilter) dayFilter.value = "";
      if (frequencyFilter) frequencyFilter.value = "";
      applyCardFilters();
      search?.focus();
    });
  }

  moreButton?.addEventListener("click", () => {
    visible += 12;
    render();
  });

  status.textContent = "Loading matching comedy shows…";
  status.hidden = false;

  Promise.all([
    fetch(feedUrl, { cache: "no-store" }).then(response => {
      if (!response.ok) throw new Error(`Feed returned ${response.status}`);
      return response.json();
    }).catch(error => { if (!isOpenMicMode) throw error; return []; }),
    isOpenMicMode ? fetch('/data/recurring-open-mics.json').then(r => { if (!r.ok) throw new Error("Recurring feed unavailable"); return r.json(); }).catch(error => { if (controls) throw error; return []; }) : Promise.resolve([])
  ])
    .then(([data, recurring]) => {
      const shows = Array.isArray(data) ? data :
        Array.isArray(data.shows) ? data.shows :
        Array.isArray(data.events) ? data.events : [];

      matches = [...shows, ...(Array.isArray(recurring) ? recurring.filter(x => x && x.recurring === true) : [])]
        .filter(show => show && typeof show === "object")
        .filter(matchesFilter)
        .sort((a, b) => {
          if (Boolean(a.recurring) !== Boolean(b.recurring)) return a.recurring ? 1 : -1;
          if (a.recurring && b.recurring) return String(a.comedian || '').localeCompare(String(b.comedian || ''));
          const da = parseDate(a);
          const db = parseDate(b);
          if (!da && !db) return 0;
          if (!da) return 1;
          if (!db) return -1;
          return da - db;
        });

      if (controls) controls.hidden = false;
      applyCardFilters();
    })
    .catch(error => {
      console.error("Themed shows error:", error);
      status.textContent = controls && grid.querySelector("article") ? "Live updates unavailable; showing the saved recurring listings below." : "Comedy listings could not be loaded right now.";
      status.hidden = false;
      moreButton.hidden = true;
    });
})();