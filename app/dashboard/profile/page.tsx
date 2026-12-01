import type { Metadata } from "next";
import Link from "next/link";
import { ProfileForm } from "../../../components/dashboard/ProfileForm";

export const metadata: Metadata = { title: "Profile — ART BAR" };

export default function ProfilePage() {
  return <section className="dashboard-shell shell dashboard-subpage"><Link className="dashboard-back" href="/dashboard">← Account overview</Link><p className="eyebrow">YOUR DETAILS</p><h1>Profile</h1><p className="dashboard-lede">Keep your contact details ready for the moments you want ART BAR nearby.</p><ProfileForm /></section>;
}
