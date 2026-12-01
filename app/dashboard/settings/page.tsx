import type { Metadata } from "next";
import Link from "next/link";
import { SettingsPanel } from "../../../components/dashboard/SettingsPanel";

export const metadata: Metadata = { title: "Settings — ART BAR" };

export default function SettingsPage() {
  return <section className="dashboard-shell shell dashboard-subpage"><Link className="dashboard-back" href="/dashboard">← Account overview</Link><p className="eyebrow">ACCOUNT CARE</p><h1>Settings</h1><p className="dashboard-lede">A few simple details about your ART BAR account.</p><SettingsPanel /></section>;
}
