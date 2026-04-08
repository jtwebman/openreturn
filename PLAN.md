# FixingTaxPrep - Practical Product Plan

## Vision

Build affordable tax software that helps people do their own taxes by walking them through the process using deterministic tax math, AI document reading, and built-in checks.

The product is not "AI does your taxes by magic." The product is:

- code does the math
- AI extracts, explains, and reviews
- the user sees source documents, explanations, confidence, and how the return is built
- the user stays in control and learns what is happening
- unsupported situations are rejected early instead of handled badly

The affordability thesis is simple: keep the supported return types narrow, automate the tedious review work, and avoid high support overhead.

The learning thesis is just as important: the more users understand where their numbers come from, what counts as deductible, and which situations need attention, the more confidently they can file on their own and the more likely they are to legally save money they would otherwise miss.

## What The Prototype Already Proved

The `/home/jt/projects/2025Taxes` project proved the core mechanics on a real return:

- deterministic federal and Oregon calculations
- PDF form filling for 1040, Schedule 1, Schedule C, 8812, 8995, OR-40, OR-A
- bank statement parsing and categorization
- AI-assisted audit against actual instructions
- regression-style verification with 100+ checks

The strongest evidence is not that AI can fill forms. It is that AI plus deterministic code can catch mistakes and surface missed issues that normal Q&A tax software misses.

## Product Thesis

The right product is guided tax prep with built-in review.

The user uploads source documents like W-2s, 1099s, 1098s, and optional bank statements, then completes a short intake. We then:

- extract key tax facts from documents
- walk the user through a draft return step by step
- show where each important number came from
- explain what the number means and why it matters
- flag issues, missing items, and unsupported situations
- let the user confirm or edit values before final output

This is a better wedge than either pure review or a black-box filing product. It is easier to trust because the user can see and verify the work, and it is easier to market because it helps people both complete and understand their taxes instead of feeling like they handed them off.

## MVP Positioning

Do not start with "tax software for everyone."

Start with:

> Upload your W-2s, 1099s, and other core tax documents, then get walked through a straightforward federal + Oregon return with built-in checks.

The positioning should emphasize that most straightforward tax returns are more understandable than people think when the software walks users through the math, the source documents, and the reasoning clearly.

### Supported In MVP

- Federal Form 1040
- Oregon resident return
- MFJ and Single
- W-2 income
- 1099-INT
- mortgage interest / property tax
- Child Tax Credit
- one simple Schedule C
- standard deduction or straightforward itemized deduction cases
- PDF output
- AI review and deduction finder

### Explicitly Not Supported At First

- multi-state returns
- partnerships, S-corps, C-corps
- rental real estate
- capital gains / brokerage imports
- K-1s
- foreign income / FBAR / FATCA
- depreciation-heavy businesses
- household employee payroll filing
- trusts / estates
- amended returns
- audit representation
- guaranteed e-file at launch

This list is a feature, not a weakness. It is how the product stays cheap and reliable.

## Core Differentiators

### 1. Deterministic Math, Not AI Math

Tax calculations come from code and tests, not model output.

AI is used for:

- OCR and extraction
- categorization
- issue spotting
- explanation
- audit against instructions

### 2. Guided Prep, Not Just Review

Most tax software focuses on questionnaires. We should focus on guided preparation from source documents:

- "Here is what we extracted"
- "Here is where it came from"
- "Here is how this flows onto your return"
- "Here is what this line means"
- "Here is what to do next"
- "Here is what looks wrong"
- "Here is what might be missing"

That is where the real value is. The product should make tax filing feel understandable rather than mysterious, and active rather than passive.

### 3. Document and Bank Statement Intelligence

Instead of asking users to remember deductions, the product can prompt:

- "We found medical spending, but you are below the threshold"
- "We found business-looking software charges after LLC formation"
- "We found a household worker payment pattern that may require attention"

These must be framed as suggestions for review, not guarantees. The product should help users learn what to look for so they can make better tax decisions over time.

### 4. Trust Through Provenance

Every important value should show:

- source document
- page reference
- extracted value
- confidence level
- whether the user confirmed it
- whether deterministic rules verified it

Without this, AI tax software will not be trusted.

## Product Principles

### Narrow Scope Wins

Every unsupported edge case avoided is a support ticket avoided.

### Confidence Over Fluency

The system must be comfortable saying:

- "I am not sure"
- "This situation is unsupported"
- "You should review this with a CPA"

### Teach While Preparing

The product should feel like a careful guide, not an overconfident chatbot. It should help users understand what they are filing, not just produce output.

### Source-Backed Output

No important value should exist without traceability.

### Understanding Creates Savings

Users are more likely to legally save money when they understand what income, deductions, credits, and edge cases actually apply to them. The product should surface those opportunities clearly without overselling certainty.

## Recommended Initial Product

### Phase 1 Product: Guided Tax Prep With Built-In Review

Ship a product that can:

- ingest W-2s, 1099-INTs, 1098s, and optional bank statements
- extract structured facts
- walk the user through a draft federal + Oregon return
- explain the source and meaning of key values
- let the user confirm and edit extracted data
- run deterministic checks
- audit against instructions
- surface issues, suggestions, and next actions during preparation

This can be sold before e-file exists because the user still gets a prepared draft return, explanations, and checks while staying in control of the filing process.

### Phase 2 Product: Stronger Prep Workflow + PDF Generation

Once the guided prep flow is stable:

- improve intake and edit flow
- strengthen explanations and education prompts
- generate ready-to-print PDFs
- expand supported forms within the narrow scope

### Phase 3 Product: E-file

Only after the above is stable and support load is understood.

## Pricing Strategy

The biggest cost risk is support, not model inference.

Pricing should therefore be simple and aligned to complexity.

### Recommended Pricing

| Product | Price | Notes |
|---|---|---|
| Guided Prep + Review | $0-$10 | Free or low-cost entry point; builds trust and lead flow |
| Federal Prep | $15-$25 | Simple supported federal return with explanations and review |
| State Add-On | +$10 | Oregon at launch |
| Schedule C Add-On | +$15 | One simple sole proprietor business |
| BYOK Option | $0 or discounted | Good for power users and open-source growth |
| E-file Add-On | Later | Add only when operationally solid |

### Pricing Principles

- keep the landing page simple
- avoid too many tiers
- charge more for complexity, not for "better AI"
- do not promise premium accuracy modes
- do not underprice support-heavy scenarios

## Cost Model

### Real Cost Drivers

- support volume
- failed or ambiguous extractions
- edge-case tax situations
- payment processing
- regulatory/compliance overhead
- e-file partner cost

### Secondary Cost Drivers

- OCR / LLM API usage
- cloud hosting
- encrypted sync

The key operational rule:

> If a return type tends to produce support tickets, either charge more, tighten scope, or do not support it.

## Go-To-Market

### Best Initial Wedge

Start with one narrow promise:

> Upload your W-2s, 1099s, and core tax documents, then get walked through your return with explanations and built-in checks.

This is easier to explain and easier to trust than "AI does your taxes." It combines guided prep, explanation, and checks in one workflow.

### Likely Early Customers

- people using FreeTaxUSA or TurboTax who want a second opinion
- Oregon households with W-2 income and kids
- simple sole proprietors who hate questionnaire-based software
- technical users who like BYOK and local-first privacy

### Messaging

Lead with:

- "do your own taxes with help, not guesswork"
- "upload your W-2s and 1099s and get walked through the rest"
- "see exactly where each number came from"
- "understand more and legally save more"
- "catch mistakes before filing"
- "keep your data encrypted and local-first"

Do not lead with:

- "AI does your taxes"
- "taxes are easy for everyone"
- "we support everyone"
- "we replace CPAs"

## Compliance And Risk

Zero-knowledge storage is useful, but it does not eliminate legal or operational obligations.

### Missing Risks We Must Plan For

- whether the product is treated as software only or tax preparation assistance
- PTIN / preparer-role implications
- ERO / transmitter requirements if e-file is added
- consumer protection and refund-policy issues
- record retention requirements
- dispute handling when users rely on AI suggestions
- incident response obligations even if stored data is encrypted
- internal logging policy for model outputs and user confirmations

### Required Product Safeguards

- unsupported-return detection during onboarding
- explicit confidence labels
- user confirmation for critical extracted values
- audit trail of edits and confirmations
- clear product terms describing scope and limitations
- escalation guidance when a real CPA is appropriate

### Operating Rule

If the system is uncertain on a tax position, it should stop and route the user to clarification, not guess.

## Architecture

### Local-First With Optional Encrypted Sync

The architecture still makes sense:

- local data store on device
- encrypted sync for convenience
- no plaintext tax documents stored server-side
- AI requests made from client or through tightly controlled proxy flows

### Recommended Technical Shape

| Layer | Technology | Reason |
|---|---|---|
| App shell | Electron or web app with strong offline support | Local-first UX |
| Local DB | SQLite | Portable and auditable |
| Tax engine | TypeScript | Deterministic and testable |
| Extraction | Vision/OCR API | Best-effort doc parsing |
| Review engine | LLM + rule checks | Suggestions and audit |
| Sync | Cloudflare R2/D1 or equivalent | Cheap encrypted sync |
| Billing | Stripe | Standard |

### Most Important Data Model Requirement

Build a canonical intermediate schema for tax facts.

Every fact should include:

- tax year
- source type
- source file reference
- extracted value
- normalized value
- confidence
- user confirmation status
- notes / rationale

This is more important than fancy UI early on.

## Confidence And Provenance Model

This is a missing core feature and should be first-class in the plan.

For each important value:

- where did it come from
- was it extracted by OCR
- was it computed by rules
- was it inferred by AI
- did the user confirm it
- what downstream forms/lines depend on it

This enables:

- trust
- debugging
- support efficiency
- dispute handling
- better product UX

## Development Roadmap

### Phase 0: Prototype (Done)

- [x] Federal and Oregon form mapping
- [x] Deterministic Python calculations
- [x] Verification suite with 100+ checks
- [x] Bank statement parsing
- [x] Real-world audit findings from one return

### Phase 1: Guided Tax Prep MVP

- [ ] define supported-return matrix
- [ ] define canonical tax fact schema
- [ ] port core calculation logic to TypeScript
- [ ] build document extraction pipeline
- [ ] build provenance/confidence model
- [ ] ingest source docs and optional bank statements
- [ ] generate guided draft return flow from extracted facts
- [ ] build confirmation/edit flow for important values
- [ ] produce explanations plus inline issues and suggestions during prep
- [ ] reject unsupported cases early
- [ ] ship local-only or local-first beta

### Phase 2: Prep Workflow Expansion

- [ ] intake UI for supported return types
- [ ] editable extracted data review screen
- [ ] federal PDF generation
- [ ] Oregon PDF generation
- [ ] deterministic cross-form validation
- [ ] payment flow
- [ ] lightweight support tooling

### Phase 3: Bank Statement Intelligence

- [ ] CSV import
- [ ] transaction categorization
- [ ] deduction suggestion engine
- [ ] business expense review for simple Schedule C users
- [ ] explanation UI showing why a transaction was flagged

### Phase 4: Sync And Operations

- [ ] client-side encryption
- [ ] optional encrypted sync
- [ ] logging and audit trail policy
- [ ] support workflow
- [ ] legal docs and retention policy

### Phase 5: E-file

- [ ] validate product stability and support burden first
- [ ] partner transmitter integration
- [ ] federal e-file flow
- [ ] state e-file where realistic
- [ ] operational runbooks for filing failures

## What Not To Build Yet

- multi-state support
- QuickBooks/Xero integrations
- Plaid
- CPA marketplace
- tax planning simulator
- "AI agent" chat experience
- broad small-business coverage
- nationwide launch marketing
- owning transmission infrastructure

All of these may be good later. All of them are distractions now.

## What Transfers From The Prototype

| Prototype Asset | Future Role |
|---|---|
| `verify_math.py` | Reference for deterministic test suite |
| `fill_forms.py` | Federal form generation reference |
| `fill_oregon.py` | Oregon module reference |
| `fill_or_a.py` | Oregon deduction logic reference |
| `fill_8812_8995.py` | Child credit / QBI reference |
| `build_db.py` | Bank statement import reference |
| `spending.db` schema | Early transaction model reference |
| `README.md` docs | field mapping and project notes |
| `AUDIT.md` | real-world error corpus and regression ideas |

## Competitive Positioning

The clearest differentiated claim is:

> We are not just tax filing software. We walk you through your taxes using your documents, show provenance for every major number, and flag likely mistakes before you file.

That is a much more credible wedge than trying to out-TurboTax TurboTax on day one.

## Naming

Keep the working name for now if it helps momentum, but the product likely wants a name that implies review, clarity, or evidence more than "fixing."

Examples:

- TaxLens
- TaxProof
- ReturnCheck
- OpenTax
- FixTax

Naming is not the blocker. Scope is.

## Summary

The business works only if the first version is narrow, disciplined, and honest about what it supports.

The correct first bet is not:

> AI tax prep for everyone

The correct first bet is:

> Guided tax prep for a narrow set of supported federal + Oregon returns, using your W-2s, 1099s, and other core documents, with deterministic math, explicit confidence, and source-backed explanations.

If that works, expand carefully. If not, the support burden will destroy the economics long before AI cost does.
