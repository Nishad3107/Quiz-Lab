import Link from "next/link";
import { Reveal } from "@/animations/Reveal";

export default function CTA() {
  return (
    <section className="px-8 py-16">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <div className="glass-panel rounded-3xl border border-white/10 p-10 md:flex md:items-center md:justify-between">
            <div>
              <h3 className="font-display text-3xl text-white">Ready to launch your next quiz?</h3>
              <p className="mt-3 text-mist/70">
                Bring your class, select topics, and let QuizLab build assessments and analytics.
              </p>
            </div>
            <Link
              href="/dashboard"
              className="mt-6 inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:translate-y-[-2px] md:mt-0"
            >
              Create a Quiz
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
