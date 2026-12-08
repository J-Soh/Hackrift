# AllergyBridge

A mobile-first Next.js front-end prototype for AllergyBridge, a hawker-stall allergy question flow. It demonstrates the diner setup, stall-owner answers, and shared read-back screens. The scripted demo uses local React state and does not connect to a backend or AI service.

## Run locally

```bash
(In root folder)
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Front-end notes

- The scroll story, pinned desktop text sequence, image parallax, and text highlight use GSAP ScrollTrigger.
- Reduced-motion preferences are respected; the story sequence is simplified on small screens.
- The scripted flow supports the nasi lemak and popiah examples. Mandarin is the active vendor-language demo; Malay and Tamil choices remain disabled until their wording is reviewed.
- The hero image is `asset/chili.jpeg`. No other image assets are required. Optional nasi lemak and popiah photos could be added later for dish-specific imagery.
- The owner-note translation is intentionally not simulated; original text remains visible.
