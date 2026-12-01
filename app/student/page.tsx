import type { Metadata } from "next";
import { StudentDashboard } from "../../components/student/StudentDashboard";

export const metadata: Metadata = { title: "Student Dashboard — ART BAR" };

export default function StudentPage() {
  return <StudentDashboard />;
}
