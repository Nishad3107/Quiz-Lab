"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import ScrollReveal from "@/animations/ScrollReveal";
import ClayButton from "@/components/ClayButton";
import ClayCard from "@/components/ClayCard";
import ClayBadge from "@/components/ClayBadge";
import ClayProgressBar from "@/components/ClayProgressBar";
import ClayInput from "@/components/ClayInput";
import PremiumLoader from "@/components/PremiumLoader";

const typeOrder = ["MCQ", "Short Answer", "Long Answer"] as const;

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

type QuizQuestion = {
  id: string;
  type: "MCQ" | "Short Answer" | "Long Answer";
  question: string;
  options?: string[];
};

type QuizData = {
  quiz: { id: string; title: string | null; status: string | null };
  questions: QuizQuestion[];
};

type Answers = Record<string, string>;

export default function QuizRunner() {
  const params = useParams();
  const quizId = Array.isArray(params?.id) ? params?.id[0] : params?.id;
  const [step, setStep] = useState<"intro" | "quiz" | "submitted">("intro");
  const [studentName, setStudentName] = useState("");
  const [answers, setAnswers] = useState<Answers>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);

  const orderedQuestions = useMemo(() => {
    if (!quizData) return [];
    return [...quizData.questions].sort(
      (a, b) => typeOrder.indexOf(a.type) - typeOrder.indexOf(b.type)
    );
  }, [quizData]);

  const totalQuestions = orderedQuestions.length;

  const completion = useMemo(() => {
    const answered = Object.values(answers).filter(Boolean).length;
    return totalQuestions ? Math.round((answered / totalQuestions) * 100) : 0;
  }, [answers, totalQuestions]);

  const currentQuestion = orderedQuestions[currentIndex];

  useEffect(() => {
    if (!quizId) return;
    if (!isUuid(quizId)) {
      setErrorMessage("Invalid quiz link.");
      return;
    }

    const loadQuiz = async () => {
      const response = await fetch(`/api/quizzes/${quizId}`);
      if (!response.ok) {
        setErrorMessage("Quiz not found or unavailable.");
        return;
      }
      const data = await response.json();
      if (data.quiz?.status !== "published") {
        setErrorMessage("This quiz is not published yet.");
        return;
      }
      setQuizData({
        quiz: data.quiz,
        questions: data.questions.map((q: any) => ({
          id: q.id,
          type: q.type,
          question: q.question,
          options: q.options ?? []
        }))
      });
    };
    loadQuiz();
  }, [quizId]);

  useEffect(() => {
    if (step !== "quiz") return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [step]);

  const startQuiz = () => {
    if (!studentName.trim()) return;
    setStep("quiz");
    setStartedAt(Date.now());
  };

  const goToQuestion = (index: number) => {
    setCurrentIndex(index);
  };

  const updateAnswer = (value: string) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }));
  };

  const submitQuiz = async () => {
    if (!quizId || !isUuid(quizId)) return;
    setSubmitting(true);
    setShowSuccess(false);

    const timeTaken = startedAt ? Math.round((Date.now() - startedAt) / 1000) : undefined;

    const response = await fetch("/api/attempts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        quizId,
        studentName,
        answers,
        timeTaken
      })
    });

    if (response.ok) {
      const data = await response.json();
      setScore(data.score ?? null);
      setShowSuccess(true);
      setStep("submitted");
    } else {
      setErrorMessage("Submission failed. Please try again.");
    }

    setSubmitting(false);
  };

  const formattedTime = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`;

  if (errorMessage) {
    return (
      <main className="px-8 pb-16 pt-6">
        <div className="mx-auto max-w-3xl">
          <ClayCard floating title="Quiz unavailable">
            <p className="text-sm text-clay-300/80">{errorMessage}</p>
          </ClayCard>
        </div>
      </main>
    );
  }

  return (
    <main className="px-8 pb-16 pt-6">
      <PremiumLoader active={submitting} success={showSuccess} label="Submitting answers" successLabel="Submission received" />
      <div className="mx-auto max-w-4xl">
        <ScrollReveal>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl text-clay-200">{quizData?.quiz.title ?? "Quiz"}</h1>
              <p className="mt-2 text-sm text-clay-300/80">Complete the assessment and submit.</p>
            </div>
            {step === "quiz" && (
              <ClayBadge variant="warning">Time left: {formattedTime}</ClayBadge>
            )}
          </div>
        </ScrollReveal>

        <AnimatePresence mode="wait">
          {step === "intro" && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="mt-8"
            >
              <ClayCard floating title="Enter your name" subtitle="Start when you are ready">
                <div className="grid gap-4">
                  <ClayInput
                    label="Student name"
                    value={studentName}
                    onChange={(event) => setStudentName(event.target.value)}
                    placeholder="Your name"
                  />
                  <ClayButton variant="primary" onClick={startQuiz}>
                    Start Quiz
                  </ClayButton>
                </div>
              </ClayCard>
            </motion.div>
          )}

          {step === "quiz" && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.4 }}
              className="mt-8 space-y-6"
            >
              <ClayCard floating>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-clay-300/70">Progress</p>
                    <ClayProgressBar value={completion} />
                  </div>
                  <div className="text-sm text-clay-300/80">
                    Question {currentIndex + 1} of {totalQuestions}
                  </div>
                </div>
              </ClayCard>

              <div className="flex flex-wrap gap-2">
                {orderedQuestions.map((item, index) => (
                  <ClayButton
                    key={item.id}
                    size="sm"
                    variant={answers[item.id] ? "primary" : "secondary"}
                    onClick={() => goToQuestion(index)}
                  >
                    {index + 1}
                  </ClayButton>
                ))}
              </div>

              {currentQuestion && (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentQuestion.id}
                    initial={{ rotateY: 90, opacity: 0 }}
                    animate={{ rotateY: 0, opacity: 1 }}
                    exit={{ rotateY: -90, opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    <ClayCard floating>
                      <div className="flex items-center justify-between">
                        <ClayBadge variant="info">{currentQuestion.type}</ClayBadge>
                        <span className="text-xs text-clay-300/70">Auto-save enabled</span>
                      </div>
                      <h2 className="mt-4 text-lg text-clay-200">{currentQuestion.question}</h2>

                      {currentQuestion.type === "MCQ" ? (
                        <div className="mt-4 grid gap-3">
                          {currentQuestion.options?.map((option) => (
                            <motion.button
                              key={option}
                              onClick={() => updateAnswer(option)}
                              className={`rounded-2xl border px-4 py-3 text-left text-sm transition ${
                                answers[currentQuestion.id] === option
                                  ? "border-clay-400 bg-clay-500/20 text-clay-200"
                                  : "border-clay-300/20 text-clay-300/80 hover:border-clay-400"
                              }`}
                              whileTap={{ scale: 0.98 }}
                              whileHover={{ y: -2 }}
                              data-cursor="hover"
                            >
                              {option}
                            </motion.button>
                          ))}
                        </div>
                      ) : (
                        <textarea
                          value={answers[currentQuestion.id] ?? ""}
                          onChange={(event) => updateAnswer(event.target.value)}
                          rows={currentQuestion.type === "Long Answer" ? 5 : 3}
                          className="mt-4 w-full rounded-2xl border border-clay-300/20 bg-clay-900/40 px-4 py-3 text-sm text-clay-200"
                          placeholder="Type your response"
                        />
                      )}

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                        <ClayButton
                          variant="secondary"
                          onClick={() => goToQuestion(Math.max(0, currentIndex - 1))}
                          disabled={currentIndex === 0}
                        >
                          Previous
                        </ClayButton>
                        {currentIndex < totalQuestions - 1 ? (
                          <ClayButton variant="primary" onClick={() => goToQuestion(currentIndex + 1)}>
                            Next
                          </ClayButton>
                        ) : (
                          <ClayButton variant="primary" onClick={submitQuiz} loading={submitting}>
                            Submit Test
                          </ClayButton>
                        )}
                      </div>
                    </ClayCard>
                  </motion.div>
                </AnimatePresence>
              )}
            </motion.div>
          )}

          {step === "submitted" && (
            <motion.div
              key="submitted"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="mt-8"
            >
              <ClayCard floating title="Submission complete" subtitle="Review your feedback">
                <div className="space-y-3 text-sm text-clay-300/80">
                  <p>Score: <span className="text-clay-200">{score ?? 0}%</span></p>
                  <p>Feedback: Your results are now available to your teacher.</p>
                </div>
              </ClayCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
