"use client";

import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";
import chiliPhoto from "../asset/chili.jpeg";

type Screen = "setup" | "vendor" | "check";
type Language = "zh-Hans" | "ms" | "ta";
type Topic = "topping" | "premade_sauce" | "shared_utensil";
type OptionId =
  | "yes_removable"
  | "yes_not_removable"
  | "no"
  | "yes"
  | "unknown"
  | "shared"
  | "separate";
type DishId = "nasi" | "popiah";

type Answer = {
  optionId?: OptionId;
  note: string;
  history: OptionId[];
};

type Question = {
  id: string;
  topic: Topic;
  title: string;
  textEn: string;
  textVendor: string;
  item: string;
  choices: { id: OptionId; vendor: string; english: string }[];
};

const dishes: Record<DishId, { name: string; vendor: string; sauce: string; topping: string; other: string }> = {
  nasi: {
    name: "Nasi lemak",
    vendor: "椰浆饭",
    sauce: "sambal",
    topping: "peanut topping",
    other: "the sambal",
  },
  popiah: {
    name: "Popiah",
    vendor: "薄饼",
    sauce: "sweet sauce",
    topping: "peanut powder",
    other: "the other fillings",
  },
};

function getQuestions(dishId: DishId): Question[] {
  const dish = dishes[dishId];

  return [
    {
      id: "q1",
      topic: "topping",
      title: "Topping",
      textEn: "Is there peanut in the toppings? Can you leave it out?",
      textVendor:
        dishId === "nasi"
          ? "椰浆饭的配料里有花生吗？可以不放吗？"
          : "这道菜的配料有花生吗？可以不放吗？",
      item: dish.topping,
      choices: [
        { id: "yes_removable", vendor: "有，可以不放", english: "Yes, can leave it out" },
        { id: "yes_not_removable", vendor: "有，不能不放", english: "Yes, can't leave it out" },
        { id: "no", vendor: "没有花生", english: "No peanut" },
        { id: "unknown", vendor: "不知道", english: "Don't know" },
      ],
    },
    {
      id: "q2",
      topic: "premade_sauce",
      title: "Premade sauce",
      textEn: `Does the ${dish.sauce} contain peanut?`,
      textVendor:
        dishId === "nasi"
          ? "参巴辣椒里有花生吗？"
          : "酱料或调味料里有花生吗？",
      item: dish.sauce,
      choices: [
        { id: "yes", vendor: "有", english: "Yes" },
        { id: "no", vendor: "没有", english: "No" },
        { id: "unknown", vendor: "不知道", english: "Don't know" },
      ],
    },
    {
      id: "q3",
      topic: "shared_utensil",
      title: "Shared utensil",
      textEn: `Is the same ladle used for the peanuts and ${dish.other}?`,
      textVendor:
        dishId === "nasi"
          ? "舀花生和舀参巴，是同一个勺子吗？"
          : "舀花生的勺子，也用来舀别的食物吗？",
      item: `${dish.topping} and ${dish.other}`,
      choices: [
        { id: "shared", vendor: "同一个", english: "Same one" },
        { id: "separate", vendor: "分开的", english: "Separate" },
        { id: "unknown", vendor: "不知道", english: "Don't know" },
      ],
    },
  ];
}

function statusFor(answer?: Answer): "confirmed" | "uncertain" | "not_answered" {
  if (!answer?.optionId) return "not_answered";
  return answer.optionId === "unknown" ? "uncertain" : "confirmed";
}

function readbackFor(question: Question, optionId: OptionId, dishId: DishId): string {
  if (question.topic === "topping") {
    const topping = dishId === "nasi" ? "花生" : "花生粉";
    if (optionId === "yes_removable") {
      return dishId === "nasi" ? "配料有花生，可以不放。" : "配料有花生粉，可以不放。";
    }
    if (optionId === "yes_not_removable") return `配料有${topping}，不能不放。`;
    if (optionId === "no") return "配料没有花生。";
    return "不知道。";
  }
  if (question.topic === "premade_sauce") {
    const sauce = dishId === "nasi" ? "参巴" : "甜酱";
    if (optionId === "yes") return `${sauce}里有花生。`;
    if (optionId === "no") return `${sauce}里没有花生。`;
    return `${sauce}有没有花生：不知道。`;
  }
  const utensils = dishId === "nasi" ? "花生和参巴" : "花生粉和其他馅料";
  if (optionId === "shared") return `${utensils}用同一个勺子。`;
  if (optionId === "separate") return `${utensils}用不同的勺子。`;
  return "不知道。";
}

function summaryFor(question: Question, optionId: OptionId): string {
  if (optionId === "unknown") {
    if (question.topic === "shared_utensil") {
      return `The stall owner doesn't know whether the same utensil is used for ${question.item}.`;
    }
    return `The stall owner doesn't know whether peanut is in the ${question.item}.`;
  }
  if (question.topic === "topping") {
    if (optionId === "yes_removable") {
      return `The stall owner says peanut is in the ${question.item} and can be left out.`;
    }
    if (optionId === "yes_not_removable") {
      return `The stall owner says peanut is in the ${question.item} and cannot be left out.`;
    }
    return `The stall owner says there is no peanut in the ${question.item}.`;
  }
  if (question.topic === "premade_sauce") {
    return optionId === "yes"
      ? `The stall owner says the ${question.item} contains peanut.`
      : `The stall owner says the ${question.item} does not contain peanut.`;
  }
  return optionId === "shared"
    ? `The stall owner says the same utensil is used for ${question.item}.`
    : `The stall owner says separate utensils are used for ${question.item}.`;
}

function ArrowIcon({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      {diagonal ? (
        <path d="M5 15 15 5M6 5h9v9" />
      ) : (
        <path d="M3.5 10h12m-5-5 5 5-5 5" />
      )}
    </svg>
  );
}

function BrandMark() {
  return (
    <a className="brand" href="#top" aria-label="AllergyBridge home">
      <span className="brand-symbol">A</span>
      <span className="brand-name">
        ALLERGY
        <br />
        BRIDGE
      </span>
    </a>
  );
}

export default function AllergyBridgeExperience() {
  const rootRef = useRef<HTMLDivElement>(null);
  const heroPhotoRef = useRef<HTMLDivElement>(null);
  const [screen, setScreen] = useState<Screen>("setup");
  const [dishId, setDishId] = useState<DishId>("nasi");
  const [language, setLanguage] = useState<Language>("zh-Hans");
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [editingQuestion, setEditingQuestion] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const questions = getQuestions(dishId);
  const dish = dishes[dishId];

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const highlightText = rootRef.current?.querySelector<HTMLElement>(".highlight-fill");
        highlightText?.classList.add("is-scroll-animated");

        if (heroPhotoRef.current) {
          gsap.to(heroPhotoRef.current, {
            yPercent: 13,
            scale: 1.09,
            ease: "none",
            scrollTrigger: {
              trigger: ".hero",
              start: "top top",
              end: "bottom top",
              scrub: 0.7,
            },
          });
        }

        gsap.to(".scroll-progress", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: rootRef.current, start: "top top", end: "bottom bottom", scrub: true },
        });

        gsap.to(".highlight-fill", {
          backgroundSize: "100% 100%",
          ease: "none",
          scrollTrigger: {
            trigger: ".clarity-section",
            start: "top 75%",
            end: "center 43%",
            scrub: 0.8,
          },
        });

        const panels = gsap.utils.toArray<HTMLElement>(".story-panel");
        const storyTrack = rootRef.current?.querySelector<HTMLElement>(".story-track");
        const storyCopy = rootRef.current?.querySelector<HTMLElement>(".story-copy");

        if (window.matchMedia("(min-width: 761px)").matches && panels.length) {
          storyTrack?.classList.add("is-sequenced");
          storyCopy?.classList.add("is-sequenced");
          gsap.set(panels.slice(1), { autoAlpha: 0, y: 24 });
          const sequence = gsap.timeline({
            scrollTrigger: {
              trigger: ".story-track",
              start: "top top",
              end: "bottom bottom",
              scrub: 0.8,
              pin: ".story-stage",
              anticipatePin: 1,
            },
          });

          panels.forEach((panel, index) => {
            sequence.to(panel, { autoAlpha: 1, y: 0, duration: 0.8 }, index);
            if (index < panels.length - 1) {
              sequence.to(panel, { autoAlpha: 0, y: -20, duration: 0.55 }, index + 0.82);
            }
          });
        } else {
          panels.forEach((panel) => {
            gsap.fromTo(
              panel,
              { autoAlpha: 0.25, y: 18 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.65,
                scrollTrigger: { trigger: panel, start: "top 82%", toggleActions: "play none none reverse" },
              },
            );
          });
        }

        return () => {
          storyTrack?.classList.remove("is-sequenced");
          storyCopy?.classList.remove("is-sequenced");
          highlightText?.classList.remove("is-scroll-animated");
        };
      });

      return () => media.revert();
    },
    { scope: rootRef },
  );

  function chooseOption(questionId: string, optionId: OptionId) {
    setAnswers((current) => {
      const previous = current[questionId] ?? { note: "", history: [] };
      const history =
        previous.optionId && previous.optionId !== optionId
          ? [...previous.history, previous.optionId]
          : previous.history;
      return { ...current, [questionId]: { ...previous, optionId, history } };
    });
  }

  function updateNote(questionId: string, note: string) {
    setAnswers((current) => ({
      ...current,
      [questionId]: { ...(current[questionId] ?? { history: [] }), note },
    }));
  }

  function startDemo() {
    if (language !== "zh-Hans") {
      setNotice("The scripted question set is currently available in Mandarin only.");
      return;
    }
    setNotice("");
    setEditingQuestion(null);
    setScreen("vendor");
  }

  function finishEditing() {
    setEditingQuestion(null);
    setScreen("check");
  }

  function beginCorrection(questionId: string) {
    setEditingQuestion(questionId);
    setScreen("vendor");
  }

  function restartDemo() {
    setAnswers({});
    setEditingQuestion(null);
    setScreen("setup");
    setNotice("");
  }

  return (
    <div className="site-shell" ref={rootRef}>
      <div className="scroll-progress" aria-hidden="true" />
      <header className="site-header">
        <BrandMark />
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#approach">Our approach</a>
          <a href="#clarity">What you learn</a>
          <a href="#demo">Try the demo</a>
        </nav>
        <a className="header-cta" href="#demo">
          Ask about a dish <ArrowIcon diagonal />
        </a>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> A clearer conversation over food</p>
            <h1>
              Ask with
              <br />
              <span className="hero-title-accent">confidence.</span>
            </h1>
            <p className="hero-description">
              One dish. Three thoughtful questions. A shared understanding of what the stall owner said.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#demo">
                Explore the demo <ArrowIcon />
              </a>
              <a className="text-link" href="#approach">
                How it works <span aria-hidden="true">↓</span>
              </a>
            </div>
            <p className="hero-footnote">MADE FOR THE MOMENT BEFORE YOU ORDER</p>
          </div>

          <div className="hero-art" aria-label="Chili crab, one of the dishes diners may ask about">
            <div className="hero-art-frame">
              <div className="hero-photo-motion" ref={heroPhotoRef}>
                <Image
                  src={chiliPhoto}
                  alt="A plate of chili crab with bright red sauce and scallions"
                  fill
                  priority
                  sizes="(max-width: 760px) 100vw, 52vw"
                  className="hero-photo"
                />
              </div>
              <div className="hero-image-shade" />
              <div className="image-index">01 / ONE DISH</div>
              <div className="image-caption">
                <span>Food is personal.</span>
                <span>Questions should be clear.</span>
              </div>
              <div className="image-stamp" aria-hidden="true">AB</div>
            </div>
            <span className="hero-side-note">A LITTLE MORE CLARITY, ONE CONVERSATION AT A TIME</span>
          </div>
          <div className="hero-bottomline">
            <span>SINGAPORE · HAWKER TABLES</span>
            <span className="hero-scroll"><span className="scroll-line" /> SCROLL TO EXPLORE</span>
            <span>01 — 03</span>
          </div>
        </section>

        <section className="story-section" id="approach" aria-labelledby="story-title">
          <div className="story-intro">
            <p className="eyebrow">A small moment, made clearer</p>
            <h2 id="story-title">The conversation starts with one dish.</h2>
          </div>
          <div className="story-track">
            <div className="story-stage">
              <div className="story-index">
                <span>THE ALLERGYBRIDGE APPROACH</span>
                <span>01 <i /> 03</span>
              </div>
              <div className="story-visual">
                <Image
                  src={chiliPhoto}
                  alt=""
                  fill
                  sizes="(max-width: 760px) 100vw, 44vw"
                  className="story-photo"
                />
                <div className="story-visual-vignette" />
                <span className="story-visual-label">A DISH-SPECIFIC CONVERSATION</span>
                <span className="story-orbit orbit-one" />
                <span className="story-orbit orbit-two" />
              </div>
              <div className="story-copy">
                <p className="eyebrow">01 — Start with the dish</p>
                <article className="story-panel">
                  <h3>One dish.</h3>
                  <p>Start with what is on the menu and the allergy the diner needs to ask about.</p>
                </article>
                <article className="story-panel">
                  <h3>Three clear questions.</h3>
                  <p>Ask about the topping, the sauce, and the utensil used to serve them.</p>
                </article>
                <article className="story-panel">
                  <h3>Read it back together.</h3>
                  <p>The stall owner checks what was understood before the diner decides what to do.</p>
                </article>
                <span className="story-copy-rule" />
                <span className="story-copy-caption">A SHARED UNDERSTANDING, NOT A VERDICT</span>
              </div>
            </div>
          </div>
          <div className="story-outro">
            <span>THREE QUESTIONS. ONE SHARED READ-BACK.</span>
            <a href="#clarity">See what the diner learns <ArrowIcon /></a>
          </div>
        </section>

        <section className="clarity-section" id="clarity" aria-labelledby="clarity-title">
          <div className="clarity-heading">
            <p className="eyebrow">The useful part is what stays clear</p>
            <h2 id="clarity-title">
              <span className="highlight-fill">What was said.</span>
              <br />
              What is still unknown.
            </h2>
            <p className="clarity-description">
              AllergyBridge keeps the owner&apos;s answer in view, including the parts that need another question.
            </p>
          </div>
          <div className="clarity-cards">
            <article className="clarity-card">
              <span className="clarity-number">01</span>
              <span className="status-mark status-confirmed" aria-hidden="true">✓</span>
              <h3>Confirmed</h3>
              <p>What the stall owner explicitly answered.</p>
              <span className="card-bottom-label">SAID BY THE OWNER</span>
            </article>
            <article className="clarity-card">
              <span className="clarity-number">02</span>
              <span className="status-mark status-unknown" aria-hidden="true">?</span>
              <h3>Not known</h3>
              <p>What the stall owner does not know.</p>
              <span className="card-bottom-label">LEFT UNCERTAIN</span>
            </article>
            <article className="clarity-card">
              <span className="clarity-number">03</span>
              <span className="status-mark status-missed" aria-hidden="true">—</span>
              <h3>Not answered</h3>
              <p>What was skipped or was not part of the questions.</p>
              <span className="card-bottom-label">STILL TO ASK</span>
            </article>
          </div>
          <p className="clarity-note">
            The app shows what was said. The diner decides using their own allergy plan.
          </p>
        </section>

        <section className="demo-section" id="demo" aria-labelledby="demo-title">
          <div className="demo-heading">
            <p className="eyebrow">A front-end prototype · No account needed</p>
            <h2 id="demo-title">See the conversation<br />from both sides.</h2>
            <p>Set up the dish, answer as the stall owner, then check what was understood together.</p>
            <div className="demo-steps" aria-label={`Current step: ${screen}`}>
              <span className={screen === "setup" ? "is-current" : "is-complete"}>01 <i /> SET UP</span>
              <span className={screen === "vendor" ? "is-current" : screen === "check" ? "is-complete" : ""}>02 <i /> OWNER ANSWERS</span>
              <span className={screen === "check" ? "is-current" : ""}>03 <i /> CHECK TOGETHER</span>
            </div>
          </div>

          <div className="demo-card" aria-live="polite">
            <div className="demo-card-topline">
              <span>ALLERGYBRIDGE · SCRIPTED DEMO</span>
              <span>{screen === "setup" ? "DINER" : screen === "vendor" ? "STALL OWNER" : "TOGETHER"}</span>
            </div>

            {screen === "setup" && (
              <section className="demo-screen" aria-labelledby="setup-title">
                <p className="screen-kicker">01 / DINER SETS UP</p>
                <h3 id="setup-title">Your allergy</h3>
                <div className="setup-allergy">
                  <span className="selected-check" aria-hidden="true">✓</span>
                  <span>Peanut</span>
                  <span className="locked-allergen">Coming soon</span>
                </div>
                <p className="field-label">STRICTNESS</p>
                <div className="strictness-option">
                  <span className="radio-dot" aria-hidden="true" />
                  <span>Even a trace makes me ill</span>
                </div>
                <label className="field-label" htmlFor="dish-select">DISH</label>
                <select
                  id="dish-select"
                  className="dish-select"
                  value={dishId}
                  onChange={(event) => {
                    setDishId(event.target.value as DishId);
                    setAnswers({});
                  }}
                >
                  <option value="nasi">Nasi lemak — 椰浆饭</option>
                  <option value="popiah">Popiah — 薄饼</option>
                </select>

                <fieldset className="language-picker">
                  <legend className="field-label">STALL OWNER&apos;S LANGUAGE</legend>
                  <div className="language-options">
                    <button
                      type="button"
                      className={`language-chip ${language === "zh-Hans" ? "selected" : ""}`}
                      aria-pressed={language === "zh-Hans"}
                      onClick={() => {
                        setLanguage("zh-Hans");
                        setNotice("");
                      }}
                    >
                      中文 <span>{language === "zh-Hans" ? "✓" : ""}</span>
                    </button>
                    <button type="button" className="language-chip draft" disabled aria-label="Bahasa Melayu, draft translation">
                      Bahasa Melayu <span>DRAFT</span>
                    </button>
                    <button type="button" className="language-chip draft" disabled aria-label="Tamil, draft translation">
                      தமிழ் <span>DRAFT</span>
                    </button>
                  </div>
                  <p className="language-note">Mandarin is the scripted demo language; wording still needs bilingual review. Malay and Tamil need fluent review.</p>
                </fieldset>

                {notice && <p className="form-notice" role="status">{notice}</p>}
                <button className="button button-primary demo-submit" type="button" onClick={startDemo}>
                  Show the stall owner <ArrowIcon />
                </button>
                <p className="screen-disclaimer">AllergyBridge helps you ask. It does not tell you whether food is safe.</p>
              </section>
            )}

            {screen === "vendor" && (
              <section className="demo-screen vendor-screen" aria-labelledby="vendor-title">
                <div className="vendor-language-row">
                  <span>中文 <b>·</b> Bahasa Melayu <b>·</b> தமிழ்</span>
                  <span className="language-current">中文 ✓</span>
                </div>
                <p className="screen-kicker">02 / STALL OWNER ANSWERS · {dish.name.toUpperCase()}</p>
                <h3 id="vendor-title" lang="zh-Hans">您好！这位顾客对花生严重过敏，一点点也不可以。请帮忙回答三个问题，谢谢！</h3>
                <p className="vendor-header-translation">Hello! This customer has a severe peanut allergy. Even a little is a problem. Please answer three questions. Thank you!</p>
                {editingQuestion && (
                  <div className="edit-banner">
                    <span>✎</span> Changing one answer · select a replacement, then return to the read-back.
                  </div>
                )}
                <div className="vendor-questions">
                  {questions.map((question, index) => {
                    const answer = answers[question.id] ?? { note: "", history: [] };
                    return (
                      <fieldset className="vendor-question" key={question.id}>
                        <legend>
                          <span className="question-count">0{index + 1}</span>
                          <span className="question-prompt">
                            <span className="question-chinese" lang="zh-Hans">{question.textVendor}</span>
                            <span className="question-english">{question.textEn}</span>
                          </span>
                          <span className="question-topic">{question.title}</span>
                        </legend>
                        <div className="answer-options">
                          {question.choices.map((choice) => (
                            <button
                              className={`answer-option ${answer.optionId === choice.id ? "is-selected" : ""}`}
                              type="button"
                              key={choice.id}
                              aria-pressed={answer.optionId === choice.id}
                              onClick={() => chooseOption(question.id, choice.id)}
                            >
                              <span className="answer-chinese" lang="zh-Hans">{choice.vendor}</span>
                              <span className="answer-english">{choice.english}</span>
                            </button>
                          ))}
                        </div>
                        <label className="note-toggle" htmlFor={`${question.id}-note`}>＋ 补充一句 <span>/ Add a note (optional)</span></label>
                        <input
                          id={`${question.id}-note`}
                          className="note-input"
                          type="text"
                          value={answer.note}
                          onChange={(event) => updateNote(question.id, event.target.value)}
                          placeholder="Owner's words, shown as written"
                          maxLength={160}
                        />
                      </fieldset>
                    );
                  })}
                </div>
                <div className="vendor-actions">
                  {editingQuestion ? (
                    <button className="button button-primary demo-submit" type="button" onClick={finishEditing}>
                      Return to read-back <ArrowIcon />
                    </button>
                  ) : (
                    <button className="button button-primary demo-submit" type="button" onClick={() => setScreen("check")}>
                      好了 <span>/ Done</span> <ArrowIcon />
                    </button>
                  )}
                  <button className="quiet-button" type="button" onClick={() => setScreen("setup")}>Back to setup</button>
                </div>
              </section>
            )}

            {screen === "check" && (
              <section className="demo-screen check-screen" aria-labelledby="check-title">
                <p className="screen-kicker">03 / CHECK TOGETHER</p>
                <h3 id="check-title"><span lang="zh-Hans">我们这样理解，对吗？</span><br /><span className="check-title-english">Did we get this right?</span></h3>
                <p className="check-intro">The stall owner checks the read-back first. The diner can review each answer below.</p>

                <div className="readback-list">
                  {questions.map((question, index) => {
                    const answer = answers[question.id];
                    const status = statusFor(answer);
                    const choice = question.choices.find((item) => item.id === answer?.optionId);
                    return (
                      <article className="readback-row" key={question.id}>
                        <span className="question-count">0{index + 1}</span>
                        <div className="readback-copy">
                          <p className="readback-vendor" lang="zh-Hans">
                            {answer?.optionId ? readbackFor(question, answer.optionId, dishId) : "—"}
                          </p>
                          <span className={`status-label status-${status}`}>
                            {status === "confirmed" ? "Confirmed by the stall owner" : status === "uncertain" ? "Not known" : "Not answered"}
                          </span>
                          {answer?.history.length ? (
                            <p className="changed-note">Changed by the stall owner · previous answer: {question.choices.find((item) => item.id === answer.history[answer.history.length - 1])?.english}</p>
                          ) : null}
                        </div>
                        <div className="readback-actions">
                          {answer?.optionId && <span className="correct-mark" aria-label="Read-back present">✓</span>}
                          <button className="edit-answer" type="button" onClick={() => beginCorrection(question.id)}>
                            ✎ 改 <span>Edit</span>
                          </button>
                        </div>
                        {choice && answer?.note.trim() && (
                          <p className="owner-note">
                            <span lang="zh-Hans">{answer.note}</span>
                            <small>Owner&apos;s words · machine translation not connected</small>
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>

                <div className="diner-summary">
                  <h4>FOR THE DINER</h4>
                  {(["confirmed", "uncertain", "not_answered"] as const).map((status) => {
                    const listed = questions.filter((question) => statusFor(answers[question.id]) === status);
                    if (!listed.length) return null;
                    const heading = status === "confirmed" ? "Confirmed by the stall owner" : status === "uncertain" ? "Not known" : "Not answered";
                    return (
                      <div className="summary-group" key={status}>
                        <h5>{heading}</h5>
                        {listed.map((question) => {
                          const optionId = answers[question.id]?.optionId;
                          return (
                            <p key={question.id}>
                              {optionId ? summaryFor(question, optionId) : `${question.textEn} — no answer recorded.`}
                            </p>
                          );
                        })}
                      </div>
                    );
                  })}
                  <div className="summary-group not-asked-group">
                    <h5>Not asked</h5>
                    <p>Cooking oil · Anything else on the plate</p>
                  </div>
                </div>

                <p className="screen-disclaimer">This shows what the stall owner said. It does not say the food is safe. Decide using your own allergy plan.</p>
                <div className="check-actions">
                  <button className="button button-primary demo-submit" type="button" onClick={restartDemo}>
                    Start another conversation <ArrowIcon />
                  </button>
                  <button className="quiet-button" type="button" onClick={() => setScreen("vendor")}>Back to answers</button>
                </div>
              </section>
            )}
          </div>
          <div className="demo-side-note">
            <span className="demo-side-number">{screen === "setup" ? "01" : screen === "vendor" ? "02" : "03"}</span>
            <p>{screen === "setup" ? "Diner holds the phone" : screen === "vendor" ? "Turn the phone to the stall owner" : "Check the read-back together"}</p>
            <span className="demo-side-rule" />
            <span className="demo-side-caption">A SCRIPTED FRONT-END PREVIEW</span>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <BrandMark />
        <p>Ask clearly. Listen carefully. Decide with your own allergy plan.</p>
        <a href="#top">BACK TO TOP ↑</a>
      </footer>
    </div>
  );
}
