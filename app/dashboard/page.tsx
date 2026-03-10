import TeacherConsole from "../dashboard/TeacherConsole";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";

export default function DashboardPage() {
  return (
    <div>
      <NavBar />
      <TeacherConsole />
      <Footer />
    </div>
  );
}
