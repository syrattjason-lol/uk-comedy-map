# Core revision platform — development priorities
Updated 12 December 2026

## Product direction
Prioritise document-led revision and original past-paper practice. Keep existing games available, but defer further arcade development, competitive systems, marketplace and optional AI/audio features until the core learning workflow is reliable. Design for professional qualifications first, while supporting other subjects.

## Core design rules
- Minimal input: upload materials, automatically detect document types and organise where evidence permits.
- Preserve original question wording, options, diagrams, question numbering, available marks and source references. Do not silently replace past-paper questions with generated variants.
- Keep private materials local by default; no copyrighted exam content in the public repository. Only share materials with appropriate rights.
- Separate imported material coverage, syllabus coverage, topic diagnostic scores, confidence and retention. Never infer full syllabus completion from incomplete sources.
- AAT-inspired simple desktop/mobile interface; avoid distracting animations, unnecessary settings and competing actions.
- Marking suggestions are not official examination marks. Distinguish source-extracted, verified, suggested and self-marked answers.

## Existing foundation (code inspection, not live QA)
The current index.html includes document imports (PDF, image OCR, DOCX, spreadsheet, CSV, text and JSON), question bank and editing, topic filters, review, flashcards and basic mock mode. Validate reliability and compatibility before replacing working features.

## Phase 1 — documents and original exam questions
- [ ] Audit actual import reliability across selectable PDFs, scanned PDFs, notes and separate question/answer papers.
- [ ] Preserve originals and source page references in a private local library.
- [ ] Auto-detect textbook/notes, question paper, mark scheme, mixed documents and syllabus; flag ambiguous classifications.
- [ ] Automatically link question paper and mark scheme by numbering, paper identity and section; flag uncertain matches.
- [ ] Support original MCQs, numerical, written, multi-part, case-study, table and diagram questions; no guessing missing keys.
- [ ] Provide clear import results, resume progress, duplicate detection and repair workflow.
- [ ] Test authorised sample materials from at least two distinct subject types.

## Phase 2 — simple revision interface
- [ ] Home with Continue revision, topic list and next recommended action.
- [ ] Library grouped by course, source, topic and material type.
- [ ] Original source reading alongside extracted notes; preserve structure.
- [ ] Topic view: notes, flashcards, knowledge check and relevant past-paper questions.
- [ ] Automatic topic mapping from headings and source metadata; unknown topics remain unmapped.
- [ ] Responsive desktop/mobile layout and local save/resume.

## Phase 3 — marking and exams
- [ ] Original paper mode, original question order, optional timer and saved attempts.
- [ ] Exact MCQ and numeric marking with explicitly configured units/tolerances.
- [ ] Written answer marking point-by-point against the source mark scheme, partial marks and maximum mark enforcement.
- [ ] Local keyword/fuzzy/semantic matching prototype with evidence highlighting, duplicate point detection and contradiction checks.
- [ ] Uncertain matches require self-marking/confirmation; allow override and retain original mark scheme.
- [ ] Validate against human-marked examples before trusting automated marks.

## Phase 4 — knowledge checks and study plans
- [ ] Dedicated topic-only diagnostic assessments.
- [ ] Red/amber/green from completed topic test results, with untested/insufficient evidence distinct.
- [ ] Display earned/available marks, sample size, date and assessment history; thresholds configurable (initial proposal: red <60%, amber 60–79%, green >=80%, not official thresholds).
- [ ] Retest with unseen questions where available; flag reused questions.
- [ ] Recommend weak topics, spaced reviews and notes.
- [ ] Track uploaded material coverage separately from known syllabus coverage; unknown coverage stays unknown.
- [ ] Confidence ratings and feedback on questionable source answers.

## Deferred
- [ ] Paid syllabus gap analysis and optional cloud AI note generation/marking/tutor.
- [ ] Audio revision, more input types and expanded accessibility.
- [ ] Study groups, rights-aware sharing and marketplace.
- [ ] Comparable competitive question sets, score integrity and cheating prevention.
- [ ] Arcade graphics, new games and competitive game rankings.

No changes to live software are implied by this roadmap. Complete each phase with desktop/mobile tests, source fidelity checks and local data preservation before releasing.
