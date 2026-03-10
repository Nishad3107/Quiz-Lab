"use client";

import { useEffect, useMemo, useState } from "react";
import ScrollReveal from "@/animations/ScrollReveal";
import ClayButton from "@/components/ClayButton";
import ClayCard from "@/components/ClayCard";
import ClayInput from "@/components/ClayInput";
import ClayBadge from "@/components/ClayBadge";
import ClayProgressBar from "@/components/ClayProgressBar";
import { useClipboard } from "@/hooks/useClipboard";
import PremiumLoader from "@/components/PremiumLoader";

const emptyQuestion = () => "";

type QuestionType = "MCQ" | "Short Answer" | "Long Answer";

type GeneratedQuestion = {
  id: string;
  type: QuestionType;
  prompt: string;
  options?: string[];
  answer: string;
};

type GeminiPayload = {
  mcq: Array<{ question: string; options: string[]; answer: string }>;
  short_answer: Array<{ question: string; answer: string }>;
  long_answer: Array<{ question: string; answer: string }>;
};

const flattenPayload = (payload: GeminiPayload): GeneratedQuestion[] => {
  const mcq = payload.mcq.map((q, index) => ({
    id: `mcq-${index + 1}`,
    type: "MCQ" as const,
    prompt: q.question,
    options: q.options,
    answer: q.answer
  }));
  const shortAnswer = payload.short_answer.map((q, index) => ({
    id: `short-${index + 1}`,
    type: "Short Answer" as const,
    prompt: q.question,
    answer: q.answer
  }));
  const longAnswer = payload.long_answer.map((q, index) => ({
    id: `long-${index + 1}`,
    type: "Long Answer" as const,
    prompt: q.question,
    answer: q.answer
  }));

  return [...mcq, ...shortAnswer, ...longAnswer];
};

type QuizListItem = {
  id: string;
  title: string | null;
  status: string | null;
  total_questions: number;
  created_at: string;
};

type AnalyticsResponse = {
  studentScores: Array<{ student: string; score: number }>;
  topicAccuracy: Array<{ topic: string; accuracy: number }>;
  questionDifficulty: Array<{ question: string; accuracy: number }>;
  completionRate: number;
  averageScore: number;
  students: string[];
  topics: string[];
  hasAttempts: boolean;
};

const defaultAnalytics: AnalyticsResponse = {
  studentScores: [],
  topicAccuracy: [],
  questionDifficulty: [],
  completionRate: 0,
  averageScore: 0,
  students: [],
  topics: [],
  hasAttempts: false
};

const safeJson = async (response: Response) => {
  try {
    return await response.json();
  } catch {
    return null;
  }
};

const safeText = async (response: Response) => {
  try {
    return await response.text();
  } catch {
    return "";
  }
};

export default function TeacherConsole() {
  const [subject, setSubject] = useState("");
  const [topics, setTopics] = useState<string[]>([""]); 
  const [totalQuestions, setTotalQuestions] = useState(10);
  const [questionCounts, setQuestionCounts] = useState({
    MCQ: 5,
    "Short Answer": 3,
    "Long Answer": 2
  });
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const [quizId, setQuizId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
  const [published, setPublished] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { copied, copy } = useClipboard();

  const [quizzes, setQuizzes] = useState<QuizListItem[]>([]);
  const [selectedQuiz, setSelectedQuiz] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState("All Students");
  const [selectedTopic, setSelectedTopic] = useState("All Topics");
  const [analytics, setAnalytics] = useState<AnalyticsResponse>(defaultAnalytics);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  const totalConfigured = useMemo(
    () => questionCounts.MCQ + questionCounts["Short Answer"] + questionCounts["Long Answer"],
    [questionCounts]
  );

  const validationError = totalConfigured !== totalQuestions
    ? "MCQ + Short Answer + Long Answer must equal Total Questions."
    : null;

  const addTopicField = () => {
    setTopics((prev) => [...prev, ""]);
  };

  const updateTopic = (index: number, value: string) => {
    setTopics((prev) => prev.map((topic, i) => (i === index ? value : topic)));
  };

  const removeTopic = (index: number) => {
    setTopics((prev) => prev.filter((_, i) => i !== index));
  };

  const updateQuestion = (id: string, patch: Partial<GeneratedQuestion>) => {
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, ...patch } : q)));
  };

  const updateOption = (id: string, index: number, value: string) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== id) return q;
        const options = q.options ? [...q.options] : [];
        options[index] = value;
        return { ...q, options };
      })
    );
  };

  const loadQuizzes = async () => {
    const response = await fetch("/api/quizzes");
    if (!response.ok) return;
    const data = await safeJson(response);
    if (!data) return;
    setQuizzes(data.quizzes ?? []);
    if (!selectedQuiz && data.quizzes?.length) {
      setSelectedQuiz(data.quizzes[0].id);
    }
  };

  const loadAnalytics = async (quizIdToLoad: string | null) => {
    if (!quizIdToLoad) {
      setAnalytics(defaultAnalytics);
      return;
    }
    setAnalyticsLoading(true);
    const params = new URLSearchParams({ quizId: quizIdToLoad });
    if (selectedStudent !== "All Students") params.set("student", selectedStudent);
    if (selectedTopic !== "All Topics") params.set("topic", selectedTopic);

    const response = await fetch(`/api/analytics?${params.toString()}`);
    if (response.ok) {
      const data = await safeJson(response);
      if (data) setAnalytics(data);
    }
    setAnalyticsLoading(false);
  };

  useEffect(() => {
    loadQuizzes();
  }, []);

  useEffect(() => {
    loadAnalytics(selectedQuiz);
    const interval = setInterval(() => loadAnalytics(selectedQuiz), 10000);
    return () => clearInterval(interval);
  }, [selectedQuiz, selectedStudent, selectedTopic]);

  const generateQuiz = async () => {
    setErrorMessage(null);
    const cleanedTopics = topics.map((topic) => topic.trim()).filter(Boolean);
    if (!subject.trim() || cleanedTopics.length === 0) {
      setErrorMessage("Subject and at least one topic are required.");
      return;
    }
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setStatus("loading");
    setPublished(false);
    setShowSuccess(false);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: subject.trim(),
          topics: cleanedTopics,
          totalQuestions,
          counts: {
            mcq: questionCounts.MCQ,
            short: questionCounts["Short Answer"],
            long: questionCounts["Long Answer"]
          }
        })
      });

      const cloned = response.clone();
      const data = await safeJson(cloned);
      if (!response.ok || !data) {
        const text = await safeText(response);
        setErrorMessage((data?.error ?? "Failed to generate quiz.") + (data?.hint ? ` ${data.hint}` : "") + (data?.details ? ` ${data.details}` : "") + (text ? ` ${text}` : ""));
        return;
      }

      setQuizId(data.quizId);
      setQuestions(flattenPayload(data.payload as GeminiPayload));
      await loadQuizzes();
    } finally {
      setStatus("done");
      setShowSuccess(true);
      setTimeout(() => setStatus("idle"), 1200);
    }
  };

  const publishQuiz = async () => {
    if (!quizId) return;
    const response = await fetch(`/api/quizzes/${quizId}/publish`, { method: "POST" });
    if (response.ok) {
      setPublished(true);
      await loadQuizzes();
    }
  };

  const heatColor = (accuracy: number) => {
    if (accuracy >= 75) return "rgba(34, 197, 94, 0.6)";
    if (accuracy >= 50) return "rgba(251, 146, 60, 0.6)";
    return "rgba(239, 68, 68, 0.6)";
  };

  return (
    <main className="px-8 pb-16 pt-6">
      <PremiumLoader active={status === "loading"} success={showSuccess} label="Generating quiz" successLabel="Quiz ready" />
      <div className="mx-auto flex max-w-6xl flex-col gap-10">
        <ScrollReveal>
          <div>
            <h1 className="font-display text-3xl text-clay-200">Teacher Dashboard</h1>
            <p className="mt-2 text-sm text-clay-300/80">
              Build quizzes, review analytics, and share assessments with students in one workspace.
            </p>
          </div>
        </ScrollReveal>

        <section className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <ScrollReveal>
            <ClayCard floating title="Create Quiz" subtitle="Configure and generate your assessment">
              <div className="grid gap-5">
                <ClayInput
                  label="Subject"
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  placeholder="e.g. Physics"
                />

                <div className="grid gap-3">
                  <p className="text-xs uppercase tracking-[0.2em] text-clay-300/70">Topics</p>
                  {topics.map((topic, index) => (
                    <div key={`topic-${index}`} className="flex flex-wrap items-center gap-3">
                      <input
                        value={topic}
                        onChange={(event) => updateTopic(index, event.target.value)}
                        className="flex-1 rounded-2xl border border-clay-300/20 bg-clay-900/40 px-4 py-3 text-sm text-clay-200"
                        placeholder={`Topic ${index + 1}`}
                      />
                      {topics.length > 1 && (
                        <ClayButton type="button" variant="ghost" onClick={() => removeTopic(index)}>
                          Remove
                        </ClayButton>
                      )}
                    </div>
                  ))}
                  <ClayButton type="button" variant="secondary" onClick={addTopicField}>
                    + Add Topic
                  </ClayButton>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <ClayInput
                    label="Total Questions"
                    type="number"
                    min={1}
                    max={100}
                    value={totalQuestions}
                    onChange={(event) => setTotalQuestions(Number(event.target.value))}
                  />
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-clay-300/70">Question configuration</p>
                    <div className="mt-3 grid gap-2">
                      {([
                        "MCQ",
                        "Short Answer",
                        "Long Answer"
                      ] as QuestionType[]).map((type) => (
                        <div key={type} className="flex items-center justify-between gap-2">
                          <span className="text-sm text-clay-300/80">{type}</span>
                          <input
                            type="number"
                            min={0}
                            value={questionCounts[type]}
                            onChange={(event) =>
                              setQuestionCounts((prev) => ({
                                ...prev,
                                [type]: Number(event.target.value)
                              }))
                            }
                            className="w-20 rounded-2xl border border-clay-300/20 bg-clay-900/40 px-3 py-2 text-sm text-clay-200"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-clay-300/70">
                  <span>Total configured: {totalConfigured}</span>
                  <span className={validationError ? "text-clay-400" : "text-clay-200"}>
                    Target: {totalQuestions}
                  </span>
                </div>

                {errorMessage && (
                  <div className="rounded-2xl border border-clay-400/40 bg-clay-900/60 px-4 py-3 text-sm text-clay-300/80">
                    {errorMessage}
                  </div>
                )}

                <ClayButton
                  type="button"
                  variant="primary"
                  onClick={generateQuiz}
                  disabled={status === "loading"}
                  loading={status === "loading"}
                >
                  {status === "loading" ? "Generating..." : "Generate Quiz"}
                </ClayButton>
              </div>
            </ClayCard>
          </ScrollReveal>

          <ScrollReveal delay={0.1}>
            <div className="grid gap-6">
              <ClayCard floating title="My Quizzes" subtitle="Live quizzes from your workspace">
                {quizzes.length === 0 ? (
                  <p className="text-sm text-clay-300/80">No quizzes yet. Generate one to get started.</p>
                ) : (
                  <div className="space-y-3">
                    {quizzes.map((quiz) => (
                      <div key={quiz.id} className="flex items-center justify-between text-sm text-clay-300/80">
                        <span>{quiz.title ?? "Untitled Quiz"}</span>
                        <ClayBadge variant={quiz.status === "published" ? "success" : "info"}>
                          {quiz.status ?? "draft"}
                        </ClayBadge>
                      </div>
                    ))}
                  </div>
                )}
              </ClayCard>

              <ClayCard floating title="Analytics" subtitle="Classwide performance overview">
                {analytics.hasAttempts ? (
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-clay-300/70">Average score</p>
                      <ClayProgressBar value={analytics.averageScore} />
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-clay-300/70">Completion rate</p>
                      <ClayProgressBar value={analytics.completionRate} />
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-clay-300/80">No attempts yet. Analytics will appear here.</p>
                )}
              </ClayCard>

              <ClayCard floating title="Student Results" subtitle="Latest submissions">
                {analytics.studentScores.length === 0 ? (
                  <p className="text-sm text-clay-300/80">No student submissions yet.</p>
                ) : (
                  <div className="space-y-3 text-sm text-clay-300/80">
                    {analytics.studentScores.slice(0, 4).map((item) => (
                      <div key={item.student} className="flex items-center justify-between">
                        <span>{item.student}</span>
                        <span className="text-clay-200">{item.score}%</span>
                      </div>
                    ))}
                  </div>
                )}
              </ClayCard>
            </div>
          </ScrollReveal>
        </section>

        <section className="grid gap-8">
          <ScrollReveal>
            <ClayCard floating title="Analytics Dashboard" subtitle="Filter and explore performance">
              <div className="grid gap-6">
                <div className="grid gap-4 md:grid-cols-3">
                  <label className="text-xs uppercase tracking-[0.2em] text-clay-300/70">
                    Student
                    <select
                      className="mt-2 w-full rounded-2xl border border-clay-300/20 bg-clay-900/40 px-4 py-3 text-sm text-clay-200"
                      value={selectedStudent}
                      onChange={(event) => setSelectedStudent(event.target.value)}
                    >
                      <option>All Students</option>
                      {analytics.students.map((student) => (
                        <option key={student}>{student}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs uppercase tracking-[0.2em] text-clay-300/70">
                    Topic
                    <select
                      className="mt-2 w-full rounded-2xl border border-clay-300/20 bg-clay-900/40 px-4 py-3 text-sm text-clay-200"
                      value={selectedTopic}
                      onChange={(event) => setSelectedTopic(event.target.value)}
                    >
                      <option>All Topics</option>
                      {analytics.topics.map((topic) => (
                        <option key={topic}>{topic}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs uppercase tracking-[0.2em] text-clay-300/70">
                    Quiz
                    <select
                      className="mt-2 w-full rounded-2xl border border-clay-300/20 bg-clay-900/40 px-4 py-3 text-sm text-clay-200"
                      value={selectedQuiz ?? ""}
                      onChange={(event) => setSelectedQuiz(event.target.value)}
                    >
                      {quizzes.map((quiz) => (
                        <option key={quiz.id} value={quiz.id}>
                          {quiz.title ?? "Untitled Quiz"}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {analyticsLoading ? (
                  <p className="text-sm text-clay-300/80">Loading analytics...</p>
                ) : !analytics.hasAttempts ? (
                  <p className="text-sm text-clay-300/80">No attempts yet for this quiz.</p>
                ) : (
                  <>
                    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                      <ClayCard>
                        <p className="text-xs uppercase tracking-[0.2em] text-clay-300/70">Student scores</p>
                        <div className="mt-4 space-y-3">
                          {analytics.studentScores.map((submission) => (
                            <div key={submission.student} className="flex items-center justify-between text-sm text-clay-300/80">
                              <span>{submission.student}</span>
                              <div className="flex items-center gap-3">
                                <div className="h-2 w-32 rounded-full bg-clay-900/50">
                                  <div
                                    className="h-2 rounded-full bg-gradient-to-r from-clay-500 to-clay-300"
                                    style={{ width: `${submission.score}%` }}
                                  />
                                </div>
                                <span className="text-clay-200">{submission.score}%</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ClayCard>
                      <ClayCard>
                        <p className="text-xs uppercase tracking-[0.2em] text-clay-300/70">Class health</p>
                        <div className="mt-4 space-y-4">
                          <div>
                            <p className="text-sm text-clay-300/80">Average class score</p>
                            <ClayProgressBar value={analytics.averageScore} />
                          </div>
                          <div>
                            <p className="text-sm text-clay-300/80">Completion rate</p>
                            <ClayProgressBar value={analytics.completionRate} />
                          </div>
                        </div>
                      </ClayCard>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                      <ClayCard>
                        <p className="text-xs uppercase tracking-[0.2em] text-clay-300/70">Topic wise performance</p>
                        <div className="mt-4 space-y-3">
                          {analytics.topicAccuracy.map((topic) => (
                            <div key={topic.topic} className="flex items-center justify-between text-sm text-clay-300/80">
                              <span>{topic.topic}</span>
                              <div className="flex items-center gap-3">
                                <div className="h-2 w-32 rounded-full bg-clay-900/50">
                                  <div
                                    className="h-2 rounded-full bg-gradient-to-r from-clay-400 to-clay-300"
                                    style={{ width: `${topic.accuracy}%` }}
                                  />
                                </div>
                                <span className="text-clay-200">{topic.accuracy}%</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ClayCard>
                      <ClayCard>
                        <p className="text-xs uppercase tracking-[0.2em] text-clay-300/70">Question difficulty</p>
                        <div className="mt-4 space-y-3">
                          {analytics.questionDifficulty.map((question) => (
                            <div key={question.question} className="text-sm text-clay-300/80">
                              <p className="line-clamp-1">{question.question}</p>
                              <div className="mt-2 h-2 rounded-full bg-clay-900/50">
                                <div
                                  className="h-2 rounded-full bg-gradient-to-r from-clay-500 to-clay-300"
                                  style={{ width: `${question.accuracy}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </ClayCard>
                    </div>

                    <ClayCard>
                      <p className="text-xs uppercase tracking-[0.2em] text-clay-300/70">Topic performance heatmap</p>
                      <div className="mt-4 grid gap-3">
                        <div className="grid grid-cols-[140px_repeat(4,minmax(0,1fr))] gap-2 text-xs text-clay-300/70">
                          <span>Topic</span>
                          <span>Accuracy</span>
                        </div>
                        {analytics.topicAccuracy.map((topic) => (
                          <div key={topic.topic} className="grid grid-cols-[140px_repeat(4,minmax(0,1fr))] gap-2">
                            <span className="text-xs text-clay-300/80">{topic.topic}</span>
                            <div
                              className="col-span-3 h-6 rounded-lg"
                              style={{
                                background: heatColor(topic.accuracy),
                                border: "1px solid rgba(255,193,171,0.2)"
                              }}
                              title={`${topic.accuracy}%`}
                            />
                          </div>
                        ))}
                      </div>
                    </ClayCard>
                  </>
                )}
              </div>
            </ClayCard>
          </ScrollReveal>
        </section>

        <section className="grid gap-8">
          <ScrollReveal>
            <ClayCard floating title="Generated Questions" subtitle="Edit before publishing">
              {questions.length === 0 ? (
                <p className="text-sm text-clay-300/80">No generated questions yet.</p>
              ) : (
                <div className="space-y-6">
                  {questions.map((question) => (
                    <div key={question.id} className="rounded-3xl border border-clay-300/15 bg-clay-900/50 p-4">
                      <div className="flex items-center justify-between">
                        <ClayBadge variant="info">{question.type}</ClayBadge>
                        <span className="text-xs text-clay-300/70">{question.id}</span>
                      </div>
                      <div className="mt-4 space-y-3">
                        <ClayInput
                          label="Prompt"
                          value={question.prompt}
                          onChange={(event) => updateQuestion(question.id, { prompt: event.target.value })}
                        />
                        {question.type === "MCQ" && (
                          <div className="grid gap-2">
                            {(question.options ?? [emptyQuestion(), emptyQuestion(), emptyQuestion(), emptyQuestion()]).map((option, index) => (
                              <ClayInput
                                key={`${question.id}-option-${index}`}
                                label={`Option ${index + 1}`}
                                value={option}
                                onChange={(event) => updateOption(question.id, index, event.target.value)}
                              />
                            ))}
                          </div>
                        )}
                        <ClayInput
                          label="Answer"
                          value={question.answer}
                          onChange={(event) => updateQuestion(question.id, { answer: event.target.value })}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ClayCard>
          </ScrollReveal>

          <ScrollReveal delay={0.1}>
            <ClayCard floating title="Publish Quiz" subtitle="Share with your class">
              <div className="flex flex-col gap-4">
                <ClayButton variant="primary" onClick={publishQuiz} disabled={!quizId}>
                  {published ? "Published" : "Publish Quiz"}
                </ClayButton>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex-1 rounded-2xl border border-clay-300/20 bg-clay-900/40 px-4 py-3 text-sm text-clay-200">
                    {quizId ? `https://quizlab.vercel.app/quiz/${quizId}` : "Generate a quiz to get a link"}
                  </div>
                  <ClayButton
                    type="button"
                    variant="secondary"
                    disabled={!quizId}
                    onClick={() => quizId && copy(`https://quizlab.vercel.app/quiz/${quizId}`)}
                  >
                    {copied ? "Copied" : "Copy link"}
                  </ClayButton>
                </div>
              </div>
            </ClayCard>
          </ScrollReveal>
        </section>
      </div>
    </main>
  );
}
