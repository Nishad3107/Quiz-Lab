export default function Footer() {
  return (
    <footer className="px-8 py-10 text-sm text-mist/50">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 border-t border-white/10 pt-6 md:flex-row md:items-center md:justify-between">
        <span>© 2026 QuizLab. Built for modern classrooms.</span>
        <div className="flex gap-4">
          <span>Privacy</span>
          <span>Terms</span>
          <span>Support</span>
        </div>
      </div>
    </footer>
  );
}
