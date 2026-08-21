"use client";

import { useRef, useState } from "react";
import { siteConfig } from "@/lib/siteConfig";
import { buildIcsFile } from "@/lib/ics";
import ConfettiBurst from "@/components/ConfettiBurst";
import ProgressDots from "@/components/ProgressDots";

type Phase =
  | "hero"
  | "quiz"
  | "schedule"
  | "review"
  | "submitting"
  | "success"
  | "error";

type Answers = {
  dateType?: string;
  cuisine?: string;
  dessert?: string;
  date?: string;
  time?: string;
  note?: string;
};

export default function HomePage() {
  const [phase, setPhase] = useState<Phase>("hero");
  const [quizIndex, setQuizIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");

  // --- "No" button dodge mechanic ---
  const containerRef = useRef<HTMLDivElement>(null);
  const [noPos, setNoPos] = useState({ top: 55, left: 64 });
  const [noHits, setNoHits] = useState(0);

  const noCaption =
    siteConfig.noButtonCaptions[
      Math.min(noHits, siteConfig.noButtonCaptions.length - 1)
    ];
  const yesScale = Math.min(1 + noHits * 0.18, 2.4);

  const dodgeNo = () => {
    setNoHits((h) => h + 1);
    setNoPos({
      top: 15 + Math.random() * 65,
      left: 10 + Math.random() * 70,
    });
  };

  const handleYes = () => {
    setConfettiTrigger((t) => t + 1);
    setQuizIndex(0);
    setPhase("quiz");
  };

  const currentQuizStep = siteConfig.quizSteps[quizIndex];
  const totalDots = siteConfig.quizSteps.length + 2; // + schedule + review
  const currentDot =
    phase === "quiz"
      ? quizIndex
      : phase === "schedule"
      ? siteConfig.quizSteps.length
      : siteConfig.quizSteps.length + 1;

  const selectQuizOption = (value: string) => {
    setAnswers((a) => ({ ...a, [currentQuizStep.id]: value }));
    setTimeout(() => {
      if (quizIndex < siteConfig.quizSteps.length - 1) {
        setQuizIndex((i) => i + 1);
      } else {
        setPhase("schedule");
      }
    }, 250);
  };

  const canContinueFromSchedule = Boolean(answers.date);

  const submit = async () => {
    setPhase("submitting");
    setErrorMsg("");
    try {
      const res = await fetch("/api/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(answers),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Something went wrong");
      }
      setConfettiTrigger((t) => t + 1);
      setPhase("success");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong");
      setPhase("error");
    }
  };

  const downloadIcs = () => {
    if (!answers.date) return;
    const blob = buildIcsFile({
      title: `Date with ${siteConfig.askerName}`,
      description: `Type: ${labelFor("dateType", answers.dateType)}\nCuisine: ${labelFor(
        "cuisine",
        answers.cuisine
      )}\nDessert: ${labelFor("dessert", answers.dessert)}\nNote: ${
        answers.note || "-"
      }`,
      date: answers.date,
      time: answers.time,
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "our-date.ics";
    a.click();
    URL.revokeObjectURL(url);
  };

  const labelFor = (stepId: string, value?: string) => {
    const step = siteConfig.quizSteps.find((s) => s.id === stepId);
    return step?.options.find((o) => o.value === value)?.label ?? value ?? "-";
  };

  return (
    <main
      className="min-h-screen flex items-center justify-center px-4 py-10 text-white"
      style={{
        background: `linear-gradient(135deg, ${siteConfig.theme.gradientFrom}, ${siteConfig.theme.gradientVia}, ${siteConfig.theme.gradientTo})`,
      }}
    >
      <ConfettiBurst trigger={confettiTrigger} />

      <div className="w-full max-w-xl">
        {phase !== "hero" && phase !== "success" && (
          <div className="mb-8">
            <ProgressDots total={totalDots} current={currentDot} />
          </div>
        )}

        {phase === "hero" && (
          <div
            ref={containerRef}
            className="relative h-80 sm:h-72 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl animate-pop flex flex-col items-center pt-10 px-6 text-center overflow-hidden"
          >
            <p className="text-lg opacity-90">{siteConfig.heroGreeting}</p>
            <h1 className="text-2xl sm:text-3xl font-bold mt-2">
              {siteConfig.heroQuestion}
            </h1>
            <p className="mt-2 text-sm opacity-80">{siteConfig.heroSubtext}</p>

            <button
              onClick={handleYes}
              className="absolute rounded-full bg-white text-grape font-bold px-6 py-3 shadow-lg transition-transform duration-200 hover:brightness-95"
              style={{
                top: "58%",
                left: "36%",
                transform: `translate(-50%, -50%) scale(${yesScale})`,
              }}
            >
              {siteConfig.yesButtonLabel}
            </button>

            <button
              onMouseEnter={dodgeNo}
              onClick={(e) => {
                e.preventDefault();
                dodgeNo();
              }}
              className="absolute rounded-full bg-white/20 border border-white/40 px-5 py-3 font-semibold transition-all duration-200 whitespace-nowrap"
              style={{
                top: `${noPos.top}%`,
                left: `${noPos.left}%`,
                transform: "translate(-50%, -50%)",
              }}
            >
              {noCaption}
            </button>
          </div>
        )}

        {phase === "quiz" && currentQuizStep && (
          <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl p-8 animate-pop">
            <h2 className="text-xl sm:text-2xl font-bold text-center">
              {currentQuizStep.title}
            </h2>
            <p className="text-center text-sm opacity-80 mt-1 mb-6">
              {currentQuizStep.subtitle}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQuizStep.options.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => selectQuizOption(opt.value)}
                  className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all hover:bg-white/20 hover:scale-[1.02] ${
                    answers[currentQuizStep.id] === opt.value
                      ? "bg-white/30 border-white"
                      : "bg-white/10 border-white/30"
                  }`}
                >
                  <span className="text-2xl">{opt.emoji}</span>
                  <span className="font-medium">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {phase === "schedule" && (
          <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl p-8 animate-pop">
            <h2 className="text-xl sm:text-2xl font-bold text-center">
              {siteConfig.scheduleStepTitle}
            </h2>
            <p className="text-center text-sm opacity-80 mt-1 mb-6">
              {siteConfig.scheduleStepSubtitle}
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Date</label>
                <input
                  type="date"
                  value={answers.date || ""}
                  onChange={(e) =>
                    setAnswers((a) => ({ ...a, date: e.target.value }))
                  }
                  className="w-full rounded-xl px-4 py-2 text-gray-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Time (optional)
                </label>
                <input
                  type="time"
                  value={answers.time || ""}
                  onChange={(e) =>
                    setAnswers((a) => ({ ...a, time: e.target.value }))
                  }
                  className="w-full rounded-xl px-4 py-2 text-gray-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Note (optional)
                </label>
                <textarea
                  value={answers.note || ""}
                  onChange={(e) =>
                    setAnswers((a) => ({ ...a, note: e.target.value }))
                  }
                  rows={3}
                  placeholder="Anything you want them to know..."
                  className="w-full rounded-xl px-4 py-2 text-gray-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-between mt-6">
              <button
                onClick={() => setPhase("quiz")}
                className="text-sm underline opacity-80 hover:opacity-100"
              >
                ← Back
              </button>
              <button
                disabled={!canContinueFromSchedule}
                onClick={() => setPhase("review")}
                className="rounded-full bg-white text-grape font-bold px-6 py-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {phase === "review" && (
          <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl p-8 animate-pop">
            <h2 className="text-xl sm:text-2xl font-bold text-center">
              {siteConfig.reviewTitle}
            </h2>
            <p className="text-center text-sm opacity-80 mt-1 mb-6">
              {siteConfig.reviewSubtitle}
            </p>

            <ul className="space-y-2 text-sm">
              <li className="flex justify-between border-b border-white/20 pb-2">
                <span className="opacity-70">Date type</span>
                <span className="font-semibold">
                  {labelFor("dateType", answers.dateType)}
                </span>
              </li>
              <li className="flex justify-between border-b border-white/20 pb-2">
                <span className="opacity-70">Cuisine</span>
                <span className="font-semibold">
                  {labelFor("cuisine", answers.cuisine)}
                </span>
              </li>
              <li className="flex justify-between border-b border-white/20 pb-2">
                <span className="opacity-70">Dessert</span>
                <span className="font-semibold">
                  {labelFor("dessert", answers.dessert)}
                </span>
              </li>
              <li className="flex justify-between border-b border-white/20 pb-2">
                <span className="opacity-70">When</span>
                <span className="font-semibold">
                  {answers.date} {answers.time ? `at ${answers.time}` : ""}
                </span>
              </li>
              {answers.note && (
                <li className="pt-1">
                  <span className="opacity-70 block mb-1">Note</span>
                  <span className="font-medium">{answers.note}</span>
                </li>
              )}
            </ul>

            <div className="flex justify-between items-center mt-6">
              <button
                onClick={() => setPhase("schedule")}
                className="text-sm underline opacity-80 hover:opacity-100"
              >
                ← Back
              </button>
              <button
                onClick={submit}
                className="rounded-full bg-white text-grape font-bold px-6 py-2"
              >
                {siteConfig.confirmButtonLabel}
              </button>
            </div>
          </div>
        )}

        {phase === "submitting" && (
          <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl p-10 text-center animate-pop">
            <p className="text-lg font-medium">Sending... 💌</p>
          </div>
        )}

        {phase === "error" && (
          <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl p-8 text-center animate-pop">
            <p className="text-lg font-medium mb-2">Hmm, that didn't send.</p>
            <p className="text-sm opacity-80 mb-4">{errorMsg}</p>
            <button
              onClick={submit}
              className="rounded-full bg-white text-grape font-bold px-6 py-2"
            >
              Try again
            </button>
          </div>
        )}

        {phase === "success" && (
          <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl p-10 text-center animate-pop animate-float">
            <h2 className="text-2xl font-bold mb-2">{siteConfig.successTitle}</h2>
            <p className="opacity-90 mb-6">{siteConfig.successSubtitle}</p>
            <button
              onClick={downloadIcs}
              className="rounded-full bg-white text-grape font-bold px-6 py-2"
            >
              {siteConfig.addToCalendarLabel}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
