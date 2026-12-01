import Link from "next/link";
import { Header } from "../../../components/layout/Header";
import { Footer } from "../../../components/layout/Footer";

export default function PortraitNotFound() {
  return <>
    <Header variant="page" current="portraits" />
    <main className="page-main">
      <div className="shell">
        <div className="empty-state not-found-block">
          <p className="eyebrow">404 — NOT IN THE CATALOGUE</p>
          <h1 className="not-found-title">THIS PORTRAIT HAS MOVED</h1>
          <p>The commission you were looking for is not listed here any more. The full catalogue is only a click away.</p>
          <Link className="button button-dark" href="/portraits">Back to the catalogue <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </main>
    <Footer />
  </>;
}