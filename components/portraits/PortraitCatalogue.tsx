"use client";

import { useMemo, useState } from "react";
import { Reveal } from "../ui/Reveal";
import { PortraitCard } from "./PortraitCard";
import { formatPrice, portraitCategories, portraitSortOptions, sortPortraits, type Portrait, type PortraitCategory, type SortId } from "../../data/portraits";

type CategoryFilter = "All" | PortraitCategory;

export function PortraitCatalogue({ portraits }: { portraits: Portrait[] }) {
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [sort, setSort] = useState<SortId>("featured");

  const featured = useMemo(() => portraits.filter((portrait) => portrait.featured).slice(0, 3), [portraits]);
  const categoryCounts = useMemo(() => portraitCategories.reduce<Record<string, number>>((totals, item) => {
    totals[item] = item === "All" ? portraits.length : portraits.filter((portrait) => portrait.category === item).length;
    return totals;
  }, {}), [portraits]);
  const visible = useMemo(() => sortPortraits(category === "All" ? portraits : portraits.filter((portrait) => portrait.category === category), sort), [category, sort, portraits]);
  const startingPrice = useMemo(() => portraits.reduce((lowest, portrait) => Math.min(lowest, portrait.basePrice), portraits[0]?.basePrice ?? 0), [portraits]);
  const activeSort = portraitSortOptions.find((option) => option.id === sort)?.label ?? "Featured";

  function resetFilters() {
    setCategory("All");
    setSort("featured");
  }

  return <>
    <section className="catalogue-hero">
      <div className="shell catalogue-hero-inner">
        <Reveal>
          <p className="eyebrow">THE ART BAR COLLECTION</p>
          <h1>PORTRAIT<br />CATALOGUE</h1>
          <p className="catalogue-lede">Every piece is hand-drawn in the studio from your photographs on archival cotton paper. Choose a style, choose a size, and we take care of the rest.</p>
        </Reveal>
        <Reveal className="catalogue-meta" delay={.1}>
          <div><b>{portraits.length}</b><span>COMMISSIONS</span></div>
          <div><b>{formatPrice(startingPrice)}<i>+</i></b><span>STARTING AT</span></div>
          <div><b>4.9<i>★</i></b><span>STUDIO RATING</span></div>
        </Reveal>
      </div>
    </section>

    {category === "All" && <section className="featured-band" aria-labelledby="featured-heading">
      <div className="shell">
        <div className="section-top"><div><p className="eyebrow">SELECTED BY THE STUDIO</p><h2 id="featured-heading">FEATURED PORTRAITS</h2></div><p className="featured-note">Our most requested commissions this season.</p></div>
        <div className="featured-rail">{featured.map((portrait, index) => <PortraitCard key={portrait.slug} portrait={portrait} index={index} />)}</div>
      </div>
    </section>}

    <section className="catalogue-list" aria-labelledby="catalogue-heading">
      <div className="shell">
        <h2 className="catalogue-heading" id="catalogue-heading">ALL PORTRAITS</h2>
        <div className="catalogue-toolbar">
          <div className="filter-group" role="group" aria-label="Filter portraits by category">
            {portraitCategories.map((item) => <button type="button" key={item} className="filter-tab" aria-pressed={category === item} onClick={() => setCategory(item)}>{item}<i aria-hidden="true">{categoryCounts[item]}</i></button>)}
          </div>
          <div className="sort-field">
            <label htmlFor="portrait-sort">SORT BY</label>
            <select id="portrait-sort" value={sort} onChange={(event) => setSort(event.target.value as SortId)}>
              {portraitSortOptions.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
            </select>
          </div>
        </div>
        <p className="catalogue-count" aria-live="polite">{visible.length === portraits.length ? `Showing all ${portraits.length} portraits` : `Showing ${visible.length} of ${portraits.length} portraits`} · {category === "All" ? "All categories" : category} · Sorted by {activeSort}</p>
        {visible.length > 0
          ? <div className="catalogue-grid">{visible.map((portrait, index) => <PortraitCard key={portrait.slug} portrait={portrait} index={index} />)}</div>
          : <div className="empty-state"><h3>Nothing in this category yet</h3><p>Try another category, or commission something completely custom.</p><button type="button" className="button button-dark" onClick={resetFilters}>Show all portraits <span aria-hidden="true">→</span></button></div>}
      </div>
    </section>
  </>;
}