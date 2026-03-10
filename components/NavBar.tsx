import Link from "next/link";
import ClayButton from "@/components/ClayButton";

export default function NavBar() {
  return (
    <nav className="flex flex-wrap items-center justify-between gap-4 px-8 py-6">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-2xl bg-clay-500 shadow-[0_16px_30px_-18px_rgba(255,107,57,0.8)]" />
        <span className="font-display text-xl text-clay-200">QuizLab</span>
      </div>
      <div className="hidden items-center gap-6 text-sm text-clay-300/70 md:flex">
        <Link href="/dashboard" className="transition hover:text-clay-200">
          Teacher Console
        </Link>
        <Link href="/quiz/demo" className="transition hover:text-clay-200">
          Student Mode
        </Link>
        <Link href="#features" className="transition hover:text-clay-200">
          Features
        </Link>
      </div>
      <Link href="/dashboard">
        <ClayButton variant="secondary">Launch Dashboard</ClayButton>
      </Link>
    </nav>
  );
}
