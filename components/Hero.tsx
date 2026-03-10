import Link from "next/link";
import { Reveal } from "@/animations/Reveal";

export default function Hero() {
  return (
    <section className="relative overflow-hidden px-8 pb-16 pt-10">
      <div className="absolute inset-0 -z-10 bg-radial-aurora opacity-80" />
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.2fr_0.8fr]">
        <div>
          <Reveal>
            <p className="text-sm uppercase tracking-[0.3em] text-aurora">
              AI Powered Quiz Creation
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="text-shadow mt-6 font-display text-4xl text-white md:text-6xl">
              Build smarter assessments and unlock student insights in minutes.
            </h1>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-6 text-lg text-mist/80">
              QuizLab blends Gemini AI, adaptive question design, and real-time analytics so
              teachers can craft rich quizzes while students get instant, personalized feedback.
            </p>
          </Reveal>
          <Reveal delay={0.3}>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="/dashboard"
                className="rounded-full bg-aurora px-6 py-3 text-sm font-semibold text-ink transition hover:translate-y-[-2px]"
              >
                Start as Teacher
              </Link>
              <Link
                href="/quiz/demo"
                className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:border-aurora hover:text-aurora"
              >
                Enter Student Mode
              </Link>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.25}>
          <div className="glass-panel relative overflow-hidden rounded-3xl p-6">
            <div className="absolute inset-0 bg-radial-ember opacity-70" />
            <div className="relative space-y-6">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-mist/60">Latest Quiz</p>
                <h3 className="mt-3 text-lg font-semibold text-white">Electric Circuits · Grade 9</h3>
                <p className="mt-2 text-sm text-mist/70">Generated 15 questions in 18 seconds</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-mist/60">Class Insights</p>
                <div className="mt-4 flex items-center justify-between text-sm text-mist/80">
                  <span>Average Score</span>
                  <span className="font-semibold text-aurora">82%</span>
                </div>
                <div className="mt-3 flex items-center justify-between text-sm text-mist/80">
                  <span>Top Weak Topic</span>
                  <span className="font-semibold text-ember">Ohm's Law</span>
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-mist/60">Student Feedback</p>
                <p className="mt-3 text-sm text-mist/70">
                  "The hints helped me understand why my answer was wrong instantly."
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
