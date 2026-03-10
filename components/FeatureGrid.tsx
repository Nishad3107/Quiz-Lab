import { Reveal } from "@/animations/Reveal";

const features = [
  {
    title: "Gemini Quiz Forge",
    description:
      "Generate MCQ, short answer, and long answer questions from any curriculum slice in seconds."
  },
  {
    title: "Topic-aware Analytics",
    description:
      "Track mastery by subject, topic, and question type to guide lesson planning."
  },
  {
    title: "Student Feedback Loop",
    description:
      "Students receive scores, hints, and next-step recommendations right after submission."
  },
  {
    title: "Secure Sharing",
    description:
      "Create shareable quiz links with access control and optional time limits."
  }
];

export default function FeatureGrid() {
  return (
    <section id="features" className="px-8 py-16">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <h2 className="font-display text-3xl text-white">Designed for teachers and students</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-4 max-w-2xl text-mist/70">
            QuizLab combines AI generation, flexible delivery, and analytics in one platform
            so you can focus on learning outcomes.
          </p>
        </Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={0.1 + index * 0.05}>
              <div className="glass-panel rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white">{feature.title}</h3>
                <p className="mt-2 text-sm text-mist/70">{feature.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
