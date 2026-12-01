import Image from "next/image";
import { Reveal } from "../ui/Reveal";

const articles = [
  { title: "5 Tips to Improve Your Portrait Drawings", date: "Sep 12, 2024", src: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=780&q=85" },
  { title: "The Objects That Make an Artist's Desk", date: "Aug 29, 2024", src: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=780&q=85" }
];

export function JournalPreview() {
  return <section className="journal section-space" id="journal"><div className="shell"><Reveal><div className="section-top"><div><p className="eyebrow">FROM OUR JOURNAL</p><h2>STORIES, TUTORIALS<br />AND INSPIRATION</h2></div><a href="#journal" className="arrow-link">View journal <span>→</span></a></div></Reveal><div className="article-grid">{articles.map((article) => <article className="article-card" key={article.title}><Image src={article.src} alt="Art journal article" width={780} height={600} sizes="(max-width: 600px) 90vw, 25vw" /><div><p>{article.date}</p><h3>{article.title}</h3><a href="#journal" className="arrow-link">Read story <span>→</span></a></div></article>)}</div></div></section>;
}
