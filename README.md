# AllergyBridge AI

**Ask clearly. Check together. Make informed decisions.**

A mobile-first, AI-assisted allergy communication prototype for Singapore's hawker centres, built for **HackRift 2026**. AllergyBridge helps English-speaking diners with a peanut allergy ask dish-specific questions in a stall owner's language, collect their answers, and review a shared bilingual read-back.

> **Prototype only.** AllergyBridge communicates what a stall owner says; it does not verify ingredients, assess medical risk, certify food, or replace a diner's own allergy management plan. Machine translations require human review.

**Repository:** [J-Soh/Hackrift](https://github.com/J-Soh/Hackrift) · **Local demo:** `http://localhost:3000` · **Hosted demo:** Pending deployment verification

---

## 1. Problem and solution

At a busy hawker stall, a diner and stall owner may not share a language. Generic allergy cards can help communicate an allergy, but may not let the diner ask about a particular dish, unfamiliar supplier sauces, or shared utensils. A misunderstanding can be especially consequential for someone with a food allergy.

AllergyBridge provides a short, structured conversation rather than an automated food-safety verdict. It asks three questions, records the stall owner's answers, translates optional notes into English, and gives both parties a chance to review and correct the result.

The prototype focuses on peanut allergy, English-speaking diners and three vendor languages: Mandarin, Malay and Tamil.

## 2. Key features

| Feature | Implementation |
| --- | --- |
| Dish-specific questions | Cached Nasi lemak and Popiah examples; live AI question generation for custom dishes |
| Multilingual interface | Mandarin (`zh-Hans`), Malay (`ms`) and Tamil (`ta`), with English question text |
| Structured answers | Fixed, code-owned option IDs for three question topics; optional notes and skipped answers |
| AI translation | English translations of vendor notes alongside the original, unaltered text |
| Shared read-back | Vendor-language answers and English summaries, with confirmation and correction controls |
| Correction history | Shows the previous answer when a previously submitted answer changes |
| Deterministic status | Confirmed, uncertain and not answered; separate list of topics not asked |
| Model resilience | Primary SEA-LION, automatic Gemma fallback, and rule-based summary fallback |
| Allergen terminology validation | Checks that generated questions contain the required peanut terminology |
| Mobile accessibility | Responsive layout, larger touch targets, clearer labels, and Mandarin/English read-aloud where browser voices are available |
| Privacy-conscious design | No accounts, application database or analytics; conversation state is held in React memory |

### Supported languages and scope

| Language | Role | Functional verification |
| --- | --- | --- |
| English | Diner interface and translations | Tested |
| Mandarin / 中文 | Vendor interface | Live website workflow tested |
| Malay / Bahasa Melayu | Vendor interface | Live website workflow tested |
| Tamil / தமிழ் | Vendor interface | Live website workflow tested |

These checks establish functionality for the examples tested, not general translation accuracy. Fluent-speaker review of all fixed strings and AI-generated wording remains necessary. Malay and Tamil read-aloud are outside the current MVP.

## 3. How it works

1. **Diner setup:** select peanut allergy, a demo or custom dish, and the vendor language. The MVP uses trace-level allergy strictness.
2. **Stall owner answers:** show three bilingual questions covering toppings, premade sauce or seasoning, and shared utensils. The vendor can tap answers, add notes or skip questions.
3. **Check together:** generate an attributed English summary and vendor-language read-back. Show original notes alongside machine translations marked pending review. The stall owner can confirm or edit answers; corrections trigger a new summary request.

The diner sees what the stall owner confirmed, what remains unknown, what was not answered, and what was not asked. A confirmed status refers to the answer, not the safety of the dish.

## 4. Technical architecture

```mermaid
flowchart TD
    U[Mobile web interface] --> Q[POST /api/questions]
    Q --> C{Cached demo dish?}
    C -->|Yes| K[Fixed multilingual questions]
    C -->|No| P[Server-side AI adapter]
    K --> V[Vendor answers and optional notes]
    V --> S[POST /api/summary]
    S --> D[Deterministic status and reference summary]
    D --> P
    P --> A[Adaption Responses API: SEA-LION]
    A -->|Failure or rejected output| B[Adaption Responses API: Gemma 4]
    A -->|Valid output| G[Backend output validation]
    B -->|Valid output| G
    G -->|Questions| V
    G -->|Summary| R[Shared bilingual read-back]
    B -->|No validated response| F{Request type}
    F -->|Summary| T[Rule-based summary; original notes untranslated]
    F -->|Custom questions| E[503 response; retry or choose cached dish]
    T --> R
    R -->|Correction| S
```

The frontend calls same-origin Next.js API routes, not the model provider directly. Validation occurs before an AI response is accepted; the adapter can retry rejected output and switch models. The cached demo questions also provide a browser-side fallback if the questions API is unreachable. A failed summary HTTP request prompts a retry rather than inventing a result in the browser.

### Technology stack

| Layer | Technology |
| --- | --- |
| Web framework | Next.js App Router (16.5.1 in the tested local build), React, TypeScript |
| UI | Tailwind CSS, CSS, GSAP / ScrollTrigger |
| Backend | Next.js server-side route handlers, Node.js runtime |
| AI provider | Adaption Labs Responses API |
| Primary model | `nemotron-SEA-LION-v4.8-120b-a12b` |
| Backup model | `gemma-4-26b-a4b-it` |
| Read-aloud | Browser Web Speech API (`speechSynthesis`) |
| Verification | Node.js test runner, TypeScript, ESLint, Next.js production build |
| State | In-memory React state; no application database |
| Hosting | HTTPS deployment planned; hosted URL not yet verified |

### Why AI is meaningful

The AI is used to generate questions for unfamiliar dishes, translate free-text vendor notes, and identify hedging or contradiction that may warrant lowering certainty. It is not used to infer missing ingredients or issue a food-safety decision. Answer IDs, status rules, required disclaimers and deterministic read-back are controlled by code.

Both configured models use Adaption Labs, so this is model-level redundancy rather than independent provider redundancy. A provider-wide outage may affect both models.

## 5. Responsible AI and privacy

- **No food verdict:** never present a dish as certified suitable for a diner with an allergy.
- **No inferred absence:** missing information stays unknown, not answered or not asked.
- **Code-owned certainty:** the model cannot raise a status; an eligible confirmed status may be lowered when a note hedges or contradicts the selected answer.
- **Verbatim original notes:** preserve the exact vendor input and show machine translation separately.
- **Explicit attribution:** summaries report what the stall owner says, not independently verified ingredient facts.
- **Terminology validation:** reject generated questions missing the required peanut term (e.g. 花生, kacang tanah, வேர்க்கடலை). This detects a specific class of error, not all mistranslations.
- **Output validation:** check schema, question IDs, allowed statuses, prohibited wording and translation requirements before accepting model output.
- **Graceful failure:** use rule-based summaries when no model response passes; retain untranslated original notes. Unsupported live question generation fails explicitly rather than returning invented questions.
- **Human review:** keep translation-review notices visible and allow the vendor to correct answers.
- **Data minimisation:** no accounts, application database or analytics. Server diagnostics log fixed event labels, timings and HTTP status, not vendor note text or credentials. The model provider receives the question/answer content needed for inference, including optional notes; avoid entering personal or identifying information. Requests to the Responses API disable storage and agentic memory options, but provider-side retention policies have not been independently audited.

Fixed final-screen disclaimer:

> This shows what the stall owner said. It does not say the food is safe. Decide using your own allergy plan.

## 6. Run locally

### Prerequisites

- Git
- A Node.js version compatible with the project's Next.js version (local development was tested using Node.js 26.14.0)
- npm
- An Adaption Labs API key with access to the Responses API and the configured models for live inference

### Install

```bash
git clone https://github.com/J-Soh/Hackrift.git
cd Hackrift
npm ci
```

### Configure environment variables

Create `.env.local` in the project root and copy the following template. Insert your own authorised API key locally; do not commit or share it.

```dotenv
ADAPTION_BASE_URL=https://api.prod.adaptionlabs.ai/api/v1
ADAPTION_API_KEY=
ADAPTION_MODEL=nemotron-SEA-LION-v4.8-120b-a12b

BACKUP_BASE_URL=https://api.prod.adaptionlabs.ai/api/v1
BACKUP_API_KEY=
BACKUP_MODEL=gemma-4-26b-a4b-it

LLM_TIMEOUT_MS=60000
LLM_MAX_OUTPUT_TOKENS=4096
LLM_DEBUG=0
```

Use the same authorised key for both models only if it has access to both. Keep environment variables server-side; never prefix these credentials with `NEXT_PUBLIC_`. The repository ignores `.env.local`. A missing provider configuration allows cached questions and deterministic summaries but not live custom question generation or note translation.

The timeout shown is the configuration used during development, per model attempt, not a guaranteed end-to-end response time. Choose an appropriate timeout for the deployment platform's request limit and test fallback behaviour there.

### Start development server

```bash
npm run dev
```

On Windows PowerShell, if script execution policy blocks npm, use `npm.cmd run dev` instead. Open [http://localhost:3000](http://localhost:3000).

### Production build

```bash
npm run build
npm run start
```

## 7. Demo walkthrough

Use the **fictional Nasi lemak stall** scenario, not a claim about a real stall or meal.

| Setup | Selection |
| --- | --- |
| Allergy | Peanut |
| Strictness | Even a trace makes me ill |
| Dish | Nasi lemak |
| Vendor language | Mandarin |

| Topic | Initial vendor answer | Optional note |
| --- | --- | --- |
| Toppings | Yes, can leave it out | Leave empty |
| Sambal | Don't know | 参巴是外面买的，我不清楚。 |
| Shared utensil | Separate | Leave empty |

Click **Done**. The sambal must remain uncertain, and its original note should appear with an English machine translation when AI is available.

On the read-back screen, edit the shared-utensil answer to **Same one** and add `啊，不对，是同一个勺子。`. Check that the earlier answer appears as changed, the new summary reports the same utensil, and the correction note is translated when available.

For a meaningful live AI demonstration, start a new conversation and enter a custom dish such as **Chicken rice**. The questions should be generated dynamically instead of coming from the demo cache. Generated wording remains subject to review.

## 8. API reference

### `POST /api/questions`

Example request:

```json
{
  "allergen": "peanut",
  "dish_en": "Nasi lemak",
  "vendor_lang": "zh-Hans"
}
```

The response contains `dish_vendor`, three `questions` (with `id`, `topic`, `text_vendor`, `text_en` and fixed `options`), and `source`. The current server returns `cache` for cached dishes and `model` for successful live generation through either model. The browser-side cache fallback is labelled `fallback`.

### `POST /api/summary`

Send a session ID, language pair (`diner: en`), allergy (`allergen: peanut`, `strictness: trace`), dish names, the questions returned by the questions endpoint and the vendor's answers. Each answer contains `question_id`, `option_id` (or `null`), `note_original` (or `null`), and optional correction `history`.

Example correction answer:

```json
{
  "question_id": "q3",
  "option_id": "shared",
  "note_original": "啊，不对，是同一个勺子。",
  "history": [
    { "option_id": "separate", "replaced_at_step": "screen3_correction" }
  ]
}
```

| Response field | Purpose |
| --- | --- |
| `session_id` | Matches the current conversation |
| `items[].status` | `confirmed`, `uncertain` or `not_answered` |
| `items[].summary_en` | Attributed English summary |
| `items[].readback_vendor` | Vendor-language read-back |
| `items[].vendor_original` | Exact original note |
| `items[].translation_en` | Machine translation, or `null` if unavailable |
| `items[].translation_review` | `pending` |
| `items[].changed_from` | Previous answer, when corrected |
| `not_answered` | IDs of skipped questions |
| `not_asked_en` | Fixed out-of-scope topics: cooking oil and anything else on the plate |
| `source` | `model`, `backup` or `template` |

Both endpoints return HTTP 400 for invalid requests. Custom question generation returns HTTP 503 if neither model can produce validated questions. See [team API specification](task/AGENTS.md#8-api-contract-contractstypests-mirrors-this) for the planned contract and route implementations for the current behaviour.

## 9. Testing and evaluation

### Run the automated checks

From the project root:

```bash
node verification/run.cjs
node --test verification/frontend.test.cjs
npm run typecheck
npm run lint
npm run build
```

The backend and frontend integration suites use mocked provider responses and actual route/transport functions. They do not replace live AI, browser or translation quality testing.

### Latest verified local results — 8 December 2026

| Check | Result |
| --- | --- |
| Backend regression tests | 22/22 passed |
| Frontend integration tests | 11/11 passed |
| Total automated tests | **33/33 passed** |
| TypeScript | Passed, zero errors |
| ESLint | Passed, zero reported errors or warnings |
| Next.js production build | Passed |
| Live website workflow | Mandarin, Malay and Tamil Nasi lemak examples tested |
| Custom dish workflow | Chicken rice, Mandarin, tested end to end |
| Live automatic model failover | Gemma successfully handled a summary after simulated primary model failure |
| Mobile layout | Initial setup and read-back screens inspected in Chrome device emulation; complete real-device HTTPS testing pending |

These results are from the team's local terminal and manual testing, not a CI certification. The recorded test evidence in the repository may lag behind the latest local run. A non-blocking Next.js workspace warning about an external lockfile was observed in the local environment.

### Observed live summary response times

| Scenario | Elapsed time |
| --- | ---: |
| Mandarin, primary model | 10.988 s |
| Malay, primary model | 7.853 s |
| Tamil, primary model | 9.145 s |
| Mean of these three primary-model requests | 9.329 s |
| Mandarin, simulated primary failure with Gemma fallback (separate run) | 2.453 s |

These are individual local API observations, not a controlled model benchmark or production latency guarantee. The fallback timing should not be interpreted as a general speed advantage over the primary model.

### Run live smoke tests

With the local server running and provider credentials configured, open a second terminal:

```bash
node test-summary.cjs
node test-multilingual.cjs
```

The Malay and Tamil smoke tests each passed seven functional checks in the recorded run. They verify translation availability, not full linguistic accuracy.

### Evaluation dataset

The current repository includes four starter cases in `verification/eval-fixtures.json`. With the server running, invoke the existing evaluation CLI:

```bash
node verification/run.cjs eval verification/eval-fixtures.json
```

The evaluator makes three summary requests per case and checks the configured expected statuses, original notes, correction history and prohibited wording. It does not independently grade translation meaning. A template response can satisfy these checks, so report AI usage separately when assessing live model quality.

The team plans to expand the dataset to 30–50 cases, with three runs per case (90–150 requests), and assess translation accuracy with fluent speakers. The final dataset, measured evaluation results and `npm run eval` alias are pending. Do not report a final accuracy percentage before the evaluation is completed.

## 10. Repository structure

```text
Hackrift/
├── app/
│   ├── api/
│   │   ├── questions/route.ts       # Question generation endpoint
│   │   └── summary/route.ts         # Summary and translation endpoint
│   ├── globals.css                 # Styling and responsive UI
│   ├── layout.tsx
│   └── page.tsx
├── asset/chili.jpeg                 # Landing page image
├── components/
│   └── AllergyBridgeExperience.tsx # Landing page and conversation flow
├── lib/
│   ├── demoCache.ts                # Fixed demo questions
│   ├── frontendApi.ts              # Browser API transport
│   ├── guardrails.ts               # Output and terminology validation
│   ├── llm.ts                      # Server-only model adapter and failover
│   ├── prompts.ts                  # Model prompts
│   ├── readAloud.ts                # Browser speech synthesis
│   ├── status.ts                   # Types, statuses and deterministic read-back
│   └── strings.ts                  # Fixed multilingual UI labels
├── scripts/eval.ts                 # Evaluation function
├── task/AGENTS.md                  # Team specification and working rules
├── verification/
│   ├── backend.test.cjs
│   ├── frontend.test.cjs
│   ├── eval-fixtures.json
│   ├── run.cjs
│   └── test-results.txt
├── test-summary.cjs
├── test-multilingual.cjs
├── package.json
└── README.md
```


## 11. Team

| Member | Contributions |
| --- | --- |
| Bo Yu | AI/backend, API integration, guardrails, model failover, frontend integration and verification |
| Joshua | Frontend design, mobile experience and interaction flow |
| Clement | Evaluation cases, user testing and claims review |
| Arshad | Product direction, presentation and demo |

---

**Built for HackRift 2026.** AllergyBridge AI is a communication prototype, not a medical or food-safety certification system.