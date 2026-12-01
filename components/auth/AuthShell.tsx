import Link from "next/link";

export function AuthShell({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return <main className="auth-page">
    <div className="auth-backdrop" aria-hidden="true" />
    <section className="auth-card" aria-labelledby="auth-title">
      <Link className="auth-wordmark" href="/" aria-label="ART BAR home">ART BAR</Link>
      <p className="eyebrow">{eyebrow}</p>
      <h1 id="auth-title">{title}</h1>
      {children}
    </section>
  </main>;
}
