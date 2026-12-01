import { ProtectedStudent } from "../../components/student/ProtectedStudent";

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedStudent>{children}</ProtectedStudent>;
}
