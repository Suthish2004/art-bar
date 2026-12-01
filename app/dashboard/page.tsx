import type { Metadata } from "next";
import { DashboardHome } from "../../components/dashboard/DashboardHome";

export const metadata: Metadata = { title: "Your Account — ART BAR" };

export default function DashboardPage() {
  return <DashboardHome />;
}
