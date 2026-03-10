"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import ClayButton from "@/components/ClayButton";
import ClayCard from "@/components/ClayCard";
import ClayBadge from "@/components/ClayBadge";
import ClayProgressBar from "@/components/ClayProgressBar";
import ScrollReveal from "@/animations/ScrollReveal";
import Link from "next/link";
import ClayCarousel from "@/components/ClayCarousel";
import dynamic from "next/dynamic";
import PremiumLoader from "@/components/PremiumLoader";

const ClayHeroScene = dynamic(() => import("@/components/ClayHeroScene"), {
  ssr: false,
  loading: () => <div className="h-[360px] w-full rounded-[32px] bg-clay-900/60" />
});

const carouselItems = [
  {
    id: "card-1",
    title: "Adaptive Hints",
    desc: "Guided nudges help students correct misconceptions in real time."
  },
  {
    id: "card-2",
    title: "Live Timer",
    desc: "Gentle pacing indicators keep students focused without stress."
  },
  {
    id: "card-3",
    title: "Confidence Meter",
    desc: "Students rate their confidence to help teachers personalize support."
  }
];

export default function LandingPage() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, -180]);
  const parallaxScale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);

  return (
    <div ref={ref} className="relative" style={{ position: "relative" }}>
      <PremiumLoader autoHide label="Loading QuizLab" />
      <NavBar />

      <motion.div
        className="pointer-events-none absolute left-[-10%] top-10 h-[420px] w-[420px] rounded-full bg-clay-600/30 blur-[120px]"
        style={{ y: parallaxY, scale: parallaxScale }}
      />
      <motion.div
        className="pointer-events-none absolute right-[-15%] top-[35%] h-[520px] w-[520px] rounded-full bg-clay-500/20 blur-[140px]"
        style={{ y: parallaxY }}
      />

      <section className="relative overflow-hidden px-8 pb-16 pt-10">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <ScrollReveal>
              <ClayBadge variant="success">AI Powered Quiz Studio</ClayBadge>
            </ScrollReveal>
            <ScrollReveal delay={0.1}>
              <motion.h1
                className="font-display text-4xl text-clay-200 md:text-6xl"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
              >
                Build clay-smooth assessments and unlock student mastery.
              </motion.h1>
            </ScrollReveal>
            <ScrollReveal delay={0.2}>
              <p className="max-w-xl text-lg text-clay-300/80">
                QuizLab blends Gemini AI, immersive analytics, and real-time feedback in a tactile
                claymorphism interface built for modern classrooms.
              </p>
            </ScrollReveal>
            <ScrollReveal delay={0.3}>
              <div className="flex flex-wrap gap-4">
                <Link href="/dashboard">
                  <ClayButton variant="primary" size="lg">Start as Teacher</ClayButton>
                </Link>
              </div>
            </ScrollReveal>
            <ScrollReveal delay={0.4}>
              <div className="flex items-center gap-6 text-sm text-clay-300/70">
                <span>Trusted by 1200+ educators</span>
                <span>Avg. quiz prep time: 3 min</span>
              </div>
            </ScrollReveal>
          </div>

          <ScrollReveal delay={0.2}>
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              data-cursor="hover"
            >
              <ClayHeroScene />
            </motion.div>
          </ScrollReveal>
        </div>
      </section>

      <section id="features" className="px-8 py-16">
        <div className="mx-auto max-w-6xl">
          <ScrollReveal>
            <h2 className="font-display text-3xl text-clay-200">Features</h2>
          </ScrollReveal>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {[
              {
                title: "Gemini Quiz Forge",
                desc: "Generate MCQ, short, and long answers from any topic in seconds."
              },
              {
                title: "Clay Analytics",
                desc: "Visualize mastery, gaps, and progress with tactile dashboards."
              },
              {
                title: "Smart Sharing",
                desc: "Create secure links and monitor live submissions."
              },
              {
                title: "Instant Feedback",
                desc: "Students receive scores, insights, and next steps instantly."
              }
            ].map((item, index) => (
              <ScrollReveal key={item.title} delay={0.05 * index}>
                <ClayCard title={item.title} subtitle={item.desc} floating />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="px-8 py-16">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <ScrollReveal>
              <h2 className="font-display text-3xl text-clay-200">How it works</h2>
            </ScrollReveal>
            <div className="mt-6 space-y-4">
              {[
                "Select subject and topics.",
                "Choose question mix and difficulty.",
                "Gemini generates a balanced quiz.",
                "Share links and review performance."
              ].map((step, index) => (
                <ScrollReveal key={step} delay={index * 0.1}>
                  <ClayCard>
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-clay-500 text-clay-900 font-semibold">
                        {index + 1}
                      </div>
                      <p className="text-clay-300/80">{step}</p>
                    </div>
                  </ClayCard>
                </ScrollReveal>
              ))}
            </div>
          </div>
          <ScrollReveal delay={0.2}>
            <ClayCard floating title="Quiz Creation Progress" subtitle="Live generation metrics">
              <div className="space-y-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-clay-300/70">Questions ready</p>
                  <ClayProgressBar value={84} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-clay-300/70">Topic coverage</p>
                  <ClayProgressBar value={72} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-clay-300/70">Balanced difficulty</p>
                  <ClayProgressBar value={91} />
                </div>
              </div>
            </ClayCard>
          </ScrollReveal>
        </div>
      </section>

      <section id="teacher-dashboard" className="px-8 py-16">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <ScrollReveal>
            <ClayCard floating title="Teacher Dashboard Preview" subtitle="Live class insights">
              <div className="grid gap-4">
                <ClayCard>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-clay-300/70">Average score</p>
                      <h3 className="text-2xl font-semibold text-clay-200">82%</h3>
                    </div>
                    <ClayBadge variant="success">+12%</ClayBadge>
                  </div>
                </ClayCard>
                <ClayCard>
                  <p className="text-xs uppercase tracking-[0.2em] text-clay-300/70">Top weak topic</p>
                  <p className="mt-2 text-lg text-clay-200">Ohm’s Law</p>
                  <p className="text-sm text-clay-300/70">32% of students need review</p>
                </ClayCard>
                <ClayCard>
                  <p className="text-xs uppercase tracking-[0.2em] text-clay-300/70">Live attempts</p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-clay-300/70">Active now</span>
                    <span className="text-clay-200">48</span>
                  </div>
                </ClayCard>
              </div>
            </ClayCard>
          </ScrollReveal>
          <ScrollReveal delay={0.2}>
            <div className="space-y-4">
              <h2 className="font-display text-3xl text-clay-200">Teacher Dashboard Preview</h2>
              <p className="text-clay-300/80">
                Track class performance, drill down by topic, and assign enrichment tasks in one view.
              </p>
              <ClayButton variant="secondary">Explore dashboard</ClayButton>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section id="student-experience" className="px-8 py-16">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <ScrollReveal>
            <div className="space-y-4">
              <h2 className="font-display text-3xl text-clay-200">Student Experience</h2>
              <p className="text-clay-300/80">
                A focused, calming interface with adaptive hints, progress tracking, and immediate
                feedback.
              </p>
              <ClayButton variant="primary">See student flow</ClayButton>
            </div>
          </ScrollReveal>
          <ScrollReveal delay={0.2}>
            <ClayCard floating>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-clay-300/70">Student</p>
                    <p className="text-lg text-clay-200">Anika Patel</p>
                  </div>
                  <ClayBadge variant="info">Attempt 2</ClayBadge>
                </div>
                <ClayProgressBar value={65} />
                <ClayCard>
                  <p className="text-xs uppercase tracking-[0.2em] text-clay-300/70">Instant feedback</p>
                  <p className="mt-2 text-sm text-clay-300/80">
                    You improved on current flow, but review parallel circuits for the next attempt.
                  </p>
                </ClayCard>
              </div>
            </ClayCard>
          </ScrollReveal>
        </div>
      </section>

      <section className="px-8 pb-8">
        <div className="mx-auto max-w-6xl">
          <ScrollReveal>
            <h3 className="font-display text-2xl text-clay-200">Swipe the student toolkit</h3>
          </ScrollReveal>
          <ScrollReveal delay={0.1}>
            <ClayCarousel
              items={carouselItems.map((item) => ({
                id: item.id,
                content: (
                  <ClayCard floating title={item.title} subtitle={item.desc} />
                )
              }))}
            />
          </ScrollReveal>
        </div>
      </section>

      <section id="cta" className="px-8 py-16">
        <div className="mx-auto max-w-5xl">
          <ScrollReveal>
            <motion.div
              className="clay-float p-10 text-center"
              initial={{ scale: 0.95 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            >
              <h2 className="font-display text-3xl text-clay-200">Launch your next AI quiz</h2>
              <p className="mt-4 text-clay-300/80">
                Build, deliver, and analyze assessments with a clay-smooth workflow.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-4">
                <Link href="/dashboard">
                  <ClayButton variant="primary" size="lg">Create Quiz</ClayButton>
                </Link>
              </div>
            </motion.div>
          </ScrollReveal>
        </div>
      </section>

      <Footer />
    </div>
  );
}
