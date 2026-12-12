# Digital Comedy Agent — development backlog
Your comedy career managed in one platform.

Status: product preview only; all backend capabilities below are planned. Free work discovery and applications must not depend on a paid subscription. Validate UK employment agency rules before launch.

## P0 — foundations
- [ ] Separate secure application backend; authentication, tenant isolation, role permissions (comedian, promoter, partner, client), audit logs, export/deletion, encrypted tokens, backups.
- [ ] Structured performer, venue, public event, private booking, available slot, application, contact, subscriber, consent, invoice and expense records. Distinguish public ticket listings from open performer slots.
- [ ] Integrate existing UK Comedy Map data with source attribution, validation, deduplication, cancellation handling, public/private controls. Never expose subscriber records in GitHub.
- [ ] Consent and preference centre, email suppression, GDPR/PECR assessment, employment-agency legal review, API permission checks.

## P1 — work discovery and promoter network (free)
- [ ] Opportunity finder: paid/unpaid spots, open mics, headline/MC, festivals, competitions, corporate/private, cruise/holiday parks, writing, media, support acts; filters by fee, radius, experience, duration, availability, deadline; alerts and saved searches.
- [ ] Public authorised source adapters, X API monitoring, Facebook administrator partnerships, branded partner pages, individual authorised submissions; no unauthorised logged-in scraping.
- [ ] Automatic opportunity inbox: scoped mailbox authorisation or filtered automatic forwarding; sender rules; parse dates, location, fees, links, deadline; dedupe, expire, match calendar; private by default; share only with permission; disconnect/delete; monitor replies.
- [ ] Universal application profile: contact, stage name, bios, credits, clips, photos, show description, style, set duration, clean/adult material, fee, availability, technical rider. Reuse approved answers, prefill supported forms, one-click review or authorised rule-based submission. Flag fees, declarations, unsupported forms and contracts; no CAPTCHA bypass or mass applications. Track status and follow-up.
- [ ] Free promoter accounts: recurrent events, slots, applications, performer search, private rosters, direct invites, authorised CSV contacts, reserve lists, confirmations, running orders, guest lists, shareable forms, embeddable widgets.
- [ ] Last-minute replacements: match opt-in, location, availability, fee, experience; notify and close once filled.
- [ ] One promoter event distributes approved public listings to city, region, venue, map, comedian profile and local digests; performer vacancies to opportunity feed; private jobs never public.

## P2 — intelligent link and marketing
- [ ] Claimable profile; automatically updated dates, location-aware gig prioritisation, original social links (Instagram, X, Facebook), tickets, press kit, corporate enquiries, merchandise, tips, show requests, website widget.
- [ ] Dynamic permanent and event-specific QR, printable assets, editable redirect, scan/outbound click metrics (not inferred follows), email opt-in.
- [ ] Fan CRM, location/radius/preferences, local alerts, monthly/weekly digest, top 3 or configurable social clips by supported views/engagement or manual choice; original post links, reusable branded HTML, preview/approval, frequency caps, unsubscribe.
- [ ] Post-gig lifecycle: thank consenting fans, clips, feedback, local dates; promoter follow-up and invoice reminder.
- [ ] Supported Instagram/X/Facebook publishing, social scheduling, posters, tour graphics, cross-promotion, referral tracking, comment-to-DM where allowed, analytics.
- [ ] Meta ads: consent-gated pixel, lawful customer-list audience matching, campaign builder, local targeting, creative testing, budget cap/approval, UTM, purchase measurement where supported, sold-out pause, comedy ads academy.

## P3 — professional administration and finance
- [ ] Promoter/client CRM, contacts, history, fees, communications, tags, follow-up dates.
- [ ] Corporate enquiry form, source attribution, pipeline, packages/extras, quote templates, contract templates, e-signatures, secure client portal, annual rebooking reminders.
- [ ] Master calendar, tentative/confirmed/blocked dates, sync, availability links, conflicts, recurring gigs.
- [ ] Tour routes and gaps, venue capacity, demand by city, travel/accommodation, job sheets, contacts, arrival times, technical riders, guest lists, ticket allocation, settlements, cancellations, Fringe deadlines and itinerary.
- [ ] Finance: agreed fees, deposits/balances, instalments, invoice PDFs, payment links, receipts, overdue reminders, reconcile confirmed payments, credit notes/refunds, currency, mileage/expenses, receipt attachments, income categories, cashflow, invoice ageing, net gig/hourly/tour earnings, CSV accountant/tax-year export.
- [ ] Professional reporting: booking conversion by source, clients, repeat work, fan acquisition, campaign results; permissions and reliable definitions.

## P4 — career and optional premium AI
- [ ] EPK, bios, headshots, showreels, verified credits, PR opportunities, press releases, podcast/media pitches, awards, reviews.
- [ ] Tasks, notifications, document library, set builder, performance diary, material notebook, feedback, duration tracking.
- [ ] Optional metered AI: unfamiliar application answers, contract summaries (not legal advice), clip selection, career/marketing analysis. Human review before sending or accepting commitments.

## Operating cost requirements
- Link to original Instagram/X videos rather than hosting; cache social metrics; reusable HTML emails; rate limits and quotas; deterministic parsing/matching/calculations; AI only on explicit request or opt-in with credits.
- Measure email/API/storage/support cost per account; separate ad spend and transaction fees; indicative £0 / £12.99 / £24.99 monthly plans, not validated or on sale.

## Acceptance gates
- Test cross-account data isolation, consent gating, unsubscribe, source permissions, duplicates and cancellations, application approval and budget controls, accurate calculations, mobile accessibility and auditability before production.
- Public preview is not a live booking or marketing service. Do not claim an integration exists until verified end to end.
