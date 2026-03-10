import Link from "next/link";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";

export default function QuizLandingPage() {
  return (
    <div>
      <NavBar />
      <main className="px-8 pb-16 pt-6">
        <div className="mx-auto max-w-3xl">
          <h1 className="font-display text-3xl text-white">Join a Quiz</h1>
          <p className="mt-3 text-sm text-mist/70">
            Open the quiz link provided by your teacher to begin.
          </p>
          <Link
            href="/quiz/demo"
            className="mt-6 inline-flex rounded-full border border-white/20 px-6 py-3 text-sm text-white transition hover:border-aurora hover:text-aurora"
          >
            Try Demo Quiz
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
