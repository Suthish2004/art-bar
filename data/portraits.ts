export type PortraitCategory = "People" | "Couples" | "Family" | "Children" | "Pets" | "Custom";

export type PortraitImage = { src: string; alt: string };

export type PortraitReview = { name: string; location: string; rating: number; quote: string };

export type PortraitSize = {
  id: string;
  label: string;
  dimensions: string;
  multiplier: number;
  note: string;
};

export type PortraitFinish = {
  id: string;
  label: string;
  description: string;
  priceAdd: number;
  extraDays: number;
};

export type PortraitPersonOption = { value: number; label: string; extra: number };

export type Portrait = {
  slug: string;
  title: string;
  category: PortraitCategory;
  medium: string;
  basePrice: number;
  summary: string;
  description: string;
  story: string;
  storyQuote: string;
  image: string;
  imageAlt: string;
  gallery: PortraitImage[];
  leadDays: { min: number; max: number };
  featured: boolean;
  publishedAt: string;
  reviews: PortraitReview[];
};

export const EXTRA_PERSON_PRICE = 1200;

export const portraitCategories: Array<"All" | PortraitCategory> = ["All", "People", "Couples", "Family", "Children", "Pets", "Custom"];

export const portraitSizes: PortraitSize[] = [
  { id: "a5", label: "A5", dimensions: "14.8 × 21 cm", multiplier: 0.8, note: "Desk sized study" },
  { id: "a4", label: "A4", dimensions: "21 × 29.7 cm", multiplier: 1, note: "Our most loved size" },
  { id: "a3", label: "A3", dimensions: "29.7 × 42 cm", multiplier: 1.5, note: "Statement piece" },
  { id: "a2", label: "A2", dimensions: "42 × 59.4 cm", multiplier: 2.1, note: "Gallery wall scale" }
];

export const portraitFinishes: PortraitFinish[] = [
  { id: "graphite", label: "Graphite", description: "Soft graphite on archival cotton paper.", priceAdd: 0, extraDays: 0 },
  { id: "charcoal", label: "Charcoal", description: "Deep charcoal shading with a velvet finish.", priceAdd: 600, extraDays: 2 },
  { id: "ink", label: "Ink & wash", description: "Brush ink washes with fine line detailing.", priceAdd: 1000, extraDays: 3 },
  { id: "colour", label: "Colour pencil", description: "Layered colour pencil on toned paper.", priceAdd: 1400, extraDays: 4 }
];

export const peopleOptions: PortraitPersonOption[] = [
  { value: 1, label: "1 person", extra: 0 },
  { value: 2, label: "2 people", extra: EXTRA_PERSON_PRICE },
  { value: 3, label: "3 people", extra: EXTRA_PERSON_PRICE * 2 },
  { value: 4, label: "4 people", extra: EXTRA_PERSON_PRICE * 3 }
];

export type SortId = "featured" | "newest" | "price-asc" | "price-desc";

export const portraitSortOptions: Array<{ id: SortId; label: string }> = [
  { id: "featured", label: "Featured" },
  { id: "newest", label: "Newest" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" }
];

export type PriceInput = { basePrice: number; sizeId: string; finishId: string; people: number };

export type PriceBreakdown = {
  total: number;
  base: number;
  sizeLabel: string;
  sizeMultiplier: number;
  finishLabel: string;
  finishAdd: number;
  people: number;
  peopleAdd: number;
};

export type DeliveryEstimate = { min: number; max: number; finishLabel: string };

function roundTo(value: number, step: number) {
  return Math.round(value / step) * step;
}

function groupIndian(value: number) {
  const digits = String(Math.round(value));
  if (digits.length <= 3) return digits;
  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${rest},${lastThree}`;
}

export function formatPrice(value: number) {
  return `₹${groupIndian(value)}`;
}

export function calculatePortraitPrice({ basePrice, sizeId, finishId, people }: PriceInput): PriceBreakdown {
  const size = portraitSizes.find((item) => item.id === sizeId) ?? portraitSizes[1];
  const finish = portraitFinishes.find((item) => item.id === finishId) ?? portraitFinishes[0];
  const extraPeople = Math.max(0, people - 1);
  const peopleAdd = extraPeople * EXTRA_PERSON_PRICE;
  const total = roundTo((basePrice + finish.priceAdd) * size.multiplier + peopleAdd, 50);
  return {
    total,
    base: basePrice,
    sizeLabel: size.label,
    sizeMultiplier: size.multiplier,
    finishLabel: finish.label,
    finishAdd: finish.priceAdd,
    people,
    peopleAdd
  };
}

export function estimateDelivery(portrait: Portrait, finishId: string): DeliveryEstimate {
  const finish = portraitFinishes.find((item) => item.id === finishId) ?? portraitFinishes[0];
  return {
    min: portrait.leadDays.min + finish.extraDays,
    max: portrait.leadDays.max + finish.extraDays,
    finishLabel: finish.label
  };
}

export function getPortrait(slug: string) {
  return portraits.find((portrait) => portrait.slug === slug);
}

export function getRelatedPortraits(portrait: Portrait, limit = 3) {
  const sameCategory = portraits.filter((item) => item.slug !== portrait.slug && item.category === portrait.category);
  const others = portraits.filter((item) => item.slug !== portrait.slug && item.category !== portrait.category);
  return [...sameCategory, ...others].slice(0, limit);
}

export function sortPortraits(list: Portrait[], sort: SortId) {
  const items = [...list];
  switch (sort) {
    case "newest":
      return items.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
    case "price-asc":
      return items.sort((a, b) => a.basePrice - b.basePrice);
    case "price-desc":
      return items.sort((a, b) => b.basePrice - a.basePrice);
    case "featured":
    default:
      return items.sort((a, b) => Number(b.featured) - Number(a.featured) || Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  }
}
const studioShots: PortraitImage[] = [
  { src: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=85", alt: "The ART BAR studio desk with drawing tools laid out" },
  { src: "https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=900&q=85", alt: "Cotton paper and a pencil resting on the studio desk" },
  { src: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?auto=format&fit=crop&w=900&q=85", alt: "A pencil study photographed on the studio easel" },
  { src: "https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=900&q=85", alt: "Colour studies pinned up in the studio while a portrait is made" }
];

const reviewPool: Record<PortraitCategory, PortraitReview[]> = {
  People: [
    { name: "Ananya R.", location: "Bengaluru", rating: 5, quote: "It looks more like him than a photograph does. We framed it the day it arrived." },
    { name: "Rahul M.", location: "Pune", rating: 5, quote: "The proof stage was so thoughtful — two small changes and it was perfect." },
    { name: "Meera S.", location: "Kochi", rating: 4.5, quote: "Delicate shading, beautiful paper. It made my mother cry." }
  ],
  Couples: [
    { name: "Nikhil & Sara", location: "Mumbai", rating: 5, quote: "Our wedding portrait hangs above the dining table. Guests always ask about it." },
    { name: "Aditi K.", location: "Delhi", rating: 5, quote: "They captured the way we actually look at each other. Unbelievable." },
    { name: "Joseph T.", location: "Chennai", rating: 4.5, quote: "A quiet, warm drawing. It felt like us, not a posed picture." }
  ],
  Family: [
    { name: "The Vermas", location: "Jaipur", rating: 5, quote: "Three generations in one frame. My father keeps it on his desk now." },
    { name: "Lakshmi P.", location: "Hyderabad", rating: 5, quote: "They layered every face with such care. Our home feels warmer." },
    { name: "Deepak N.", location: "Indore", rating: 4.5, quote: "We ordered a large size and it fills the wall beautifully." }
  ],
  Children: [
    { name: "Priya D.", location: "Coimbatore", rating: 5, quote: "That exact crooked smile. My daughter thinks it is magic." },
    { name: "Farhan A.", location: "Lucknow", rating: 5, quote: "Gentle with the details and so quick with the delivery." },
    { name: "Sneha B.", location: "Nagpur", rating: 4.5, quote: "A keepsake we will hand down. Worth every rupee." }
  ],
  Pets: [
    { name: "Karthik V.", location: "Bengaluru", rating: 5, quote: "Our old boy, exactly as we remember him. I cried when I unrolled it." },
    { name: "Ritika J.", location: "Gurugram", rating: 5, quote: "The fur is drawn hair by hair. Incredible graphite work." },
    { name: "Manoj S.", location: "Thrissur", rating: 4.5, quote: "A beautiful tribute. The care card was a lovely touch." }
  ],
  Custom: [
    { name: "Ishita G.", location: "Kolkata", rating: 5, quote: "I asked for something unusual and they understood it immediately." },
    { name: "Vikram S.", location: "Noida", rating: 5, quote: "They drew a house from a faded 1970s photograph. Flawless." },
    { name: "Anita M.", location: "Mysuru", rating: 4.5, quote: "Thoughtful planning, honest pricing, no surprises." }
  ]
};
export const portraits: Portrait[] = [
  {
    slug: "the-quiet-gaze",
    title: "The Quiet Gaze",
    category: "People",
    medium: "Graphite on cotton paper",
    basePrice: 4500,
    summary: "A single portrait built around one honest expression, drawn from your favourite photograph.",
    description: "One face, held calmly in the middle of the frame. The Quiet Gaze is our most requested commission: a soft graphite portrait where every highlight is left as bare paper and every shadow is layered slowly, so the drawing keeps breathing even after it is framed.",
    story: "This portrait began as a birthday gift for a father who never liked being photographed. We drew him from a picture taken at his daughter's wedding — the only one where he looked relaxed. Six weeks later it hung above his desk, and he told us it was the first time he recognised himself.",
    storyQuote: "A portrait should hold the person, not the pose.",
    image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Graphite style portrait of a person looking calmly towards the light",
    gallery: [studioShots[3], studioShots[0]],
    leadDays: { min: 10, max: 16 },
    featured: true,
    publishedAt: "2026-06-18",
    reviews: reviewPool.People
  },
  {
    slug: "ink-and-shadow",
    title: "Ink & Shadow",
    category: "People",
    medium: "Brush ink with fine liner",
    basePrice: 5200,
    summary: "High contrast ink work for a bold, editorial wall.",
    description: "Ink & Shadow uses brush washes and a fine liner to build deep contrast. The result is graphic and confident — a portrait that reads beautifully from across a room and still rewards a close look.",
    story: "We developed this finish for a musician who wanted his studio wall to look like a record sleeve. The washes took three passes, each dried overnight, before the liner outlines were laid in.",
    storyQuote: "Contrast is what makes a face unforgettable.",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Ink style portrait of a woman in soft directional light",
    gallery: [studioShots[1], studioShots[2]],
    leadDays: { min: 11, max: 17 },
    featured: false,
    publishedAt: "2026-04-02",
    reviews: reviewPool.People
  },
  {
    slug: "studio-light",
    title: "Studio Light",
    category: "People",
    medium: "Charcoal on toned paper",
    basePrice: 4800,
    summary: "Charcoal depth with a warm toned ground, for portraits with atmosphere.",
    description: "Drawn on warm toned paper, Studio Light uses charcoal for the shadows and white pastel for the highlights. The toned ground stays visible between them, giving the portrait its quiet, filmic atmosphere.",
    story: "A photographer commissioned this piece of herself after forty years behind the camera. The toned paper was chosen so the light in the drawing would match the light she always chased.",
    storyQuote: "Half of a charcoal drawing is the paper you leave alone.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Charcoal style portrait of a man in low warm light",
    gallery: [studioShots[2], studioShots[3]],
    leadDays: { min: 12, max: 19 },
    featured: false,
    publishedAt: "2026-05-21",
    reviews: reviewPool.People
  },
{
    slug: "the-vow",
    title: "The Vow",
    category: "Couples",
    medium: "Graphite on cotton paper",
    basePrice: 7500,
    summary: "A wedding portrait drawn from the moment, not the pose.",
    description: "Two people, one drawing. The Vow is composed as a single balanced image — shoulders tilted towards each other, hands suggested rather than described — so the portrait feels like a moment rather than a photograph.",
    story: "The first Vow was made from a photograph taken two seconds after the ceremony, when nobody was looking at the camera. That in-between moment is exactly what we look for now.",
    storyQuote: "The best wedding portrait is the one nobody posed for.",
    image: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Drawing style portrait of a couple standing close together",
    gallery: [studioShots[0], studioShots[1]],
    leadDays: { min: 13, max: 19 },
    featured: true,
    publishedAt: "2026-06-30",
    reviews: reviewPool.Couples
  },
  {
    slug: "first-dance",
    title: "First Dance",
    category: "Couples",
    medium: "Graphite with white pastel",
    basePrice: 8200,
    summary: "Movement, held still — a portrait of a couple mid-dance.",
    description: "First Dance is drawn for the moments that are hard to photograph well: motion, low light, laughter. Highlights are lifted with white pastel so the couple seems to step out of the paper.",
    story: "A couple sent us nine blurred phone photographs from their sangeet. We rebuilt the pose across three thumbnail sketches before drawing it at full size.",
    storyQuote: "Blur is not a mistake. It is movement.",
    image: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Pencil style portrait of a couple dancing in low light",
    gallery: [studioShots[3], studioShots[2]],
    leadDays: { min: 14, max: 21 },
    featured: false,
    publishedAt: "2026-03-14",
    reviews: reviewPool.Couples
  },
  {
    slug: "quiet-morning",
    title: "Quiet Morning",
    category: "Couples",
    medium: "Ink & wash on cotton paper",
    basePrice: 7200,
    summary: "An everyday portrait for couples who prefer the ordinary.",
    description: "No occasion, no dressing up — Quiet Morning is drawn from an ordinary, unhurried photograph. Washes set the light, and a single fine liner weight keeps it intimate.",
    story: "It started as an anniversary commission from a couple who had no wedding photographs at all, only a picture taken on a balcony with two cups of tea.",
    storyQuote: "Ordinary days are the ones we miss most.",
    image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Ink wash style portrait of a couple sitting together at home",
    gallery: [studioShots[1], studioShots[3]],
    leadDays: { min: 12, max: 18 },
    featured: false,
    publishedAt: "2026-05-06",
    reviews: reviewPool.Couples
  },
{
    slug: "generations",
    title: "Generations",
    category: "Family",
    medium: "Graphite on cotton paper",
    basePrice: 9500,
    summary: "Three generations in one hand-drawn frame.",
    description: "Generations is our largest family composition: multiple faces, one continuous light. We plan the layout with you first, sketch it small, and only then commit to the final sheet.",
    story: "A family of eleven asked us to draw everyone from photographs taken across four decades. We rebuilt the group as if they had all been photographed on the same afternoon.",
    storyQuote: "A family portrait is a timeline you can hang.",
    image: "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Pencil style portrait of a family gathered together",
    gallery: [studioShots[2], studioShots[0]],
    leadDays: { min: 15, max: 22 },
    featured: true,
    publishedAt: "2026-06-08",
    reviews: reviewPool.Family
  },
  {
    slug: "home-together",
    title: "Home, Together",
    category: "Family",
    medium: "Colour pencil on toned paper",
    basePrice: 11000,
    summary: "A warm colour portrait of the whole household — pets included.",
    description: "Home, Together is drawn in layered colour pencil on toned paper. Faces are kept soft while clothing and surroundings carry the colour, so the drawing stays calm rather than busy.",
    story: "Two parents, three children and one very old labrador. The labrador, we were told, had to be in the middle. He is.",
    storyQuote: "Your home is part of the portrait too.",
    image: "https://images.unsplash.com/photo-1476703993599-0035a21b17a9?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Colour portrait of a family at home in warm window light",
    gallery: [studioShots[0], studioShots[3]],
    leadDays: { min: 16, max: 24 },
    featured: false,
    publishedAt: "2026-04-27",
    reviews: reviewPool.Family
  },
{
    slug: "small-wonder",
    title: "Small Wonder",
    category: "Children",
    medium: "Graphite on cotton paper",
    basePrice: 4200,
    summary: "A child's portrait, drawn gently and kept simple.",
    description: "Children never sit still, so we draw from photographs. Small Wonder keeps the background almost empty and puts all the detail into the eyes and the small, unguarded expression.",
    story: "The original Small Wonder was made for a first birthday, from a photograph taken a second before the cake arrived.",
    storyQuote: "Childhood is a face you only get to draw once.",
    image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Gentle pencil portrait of a young child",
    gallery: [studioShots[1], studioShots[2]],
    leadDays: { min: 10, max: 16 },
    featured: false,
    publishedAt: "2026-06-22",
    reviews: reviewPool.Children
  },
  {
    slug: "the-little-reader",
    title: "The Little Reader",
    category: "Children",
    medium: "Charcoal and soft pastel",
    basePrice: 4600,
    summary: "A quiet moment — a child lost in a book, captured in charcoal.",
    description: "Drawn from a photograph taken mid-sentence, The Little Reader uses charcoal for the soft edges and pale pastel for the page light. It is a portrait about attention, not appearance.",
    story: "A school librarian commissioned this of her own daughter, who read her way through an entire summer on one window seat.",
    storyQuote: "Some portraits are really about what a child is looking at.",
    image: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Charcoal style drawing of a child reading quietly",
    gallery: [studioShots[3], studioShots[1]],
    leadDays: { min: 11, max: 17 },
    featured: false,
    publishedAt: "2026-02-19",
    reviews: reviewPool.Children
  },
{
    slug: "loyal-companion",
    title: "Loyal Companion",
    category: "Pets",
    medium: "Graphite on cotton paper",
    basePrice: 3800,
    summary: "A pet portrait drawn hair by hair, from your best photograph.",
    description: "Loyal Companion is drawn with a very fine graphite point, building fur in layers. We ask for two or three photographs — one of the face, and one that shows the character you remember.",
    story: "Most pet commissions arrive when someone has just lost a companion. We draw slowly, and we keep the expression you describe rather than the one in the photograph.",
    storyQuote: "You know their face better than any camera does.",
    image: "https://images.unsplash.com/photo-1592194996308-7b43878e84a6?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Pencil style portrait of a dog looking towards the camera",
    gallery: [studioShots[2], studioShots[0]],
    leadDays: { min: 9, max: 14 },
    featured: true,
    publishedAt: "2026-06-26",
    reviews: reviewPool.Pets
  },
  {
    slug: "the-silent-friend",
    title: "The Silent Friend",
    category: "Pets",
    medium: "Graphite and white pastel",
    basePrice: 4100,
    summary: "Cats, drawn with soft edges and a lot of patience.",
    description: "Fur, whiskers and the particular stillness of a cat. The Silent Friend is drawn in graphite with touches of white pastel for whisker highlights and bright eyes.",
    story: "A commission for a cat who claimed a chair, a windowsill and an entire family. The final drawing keeps the windowsill light behind him.",
    storyQuote: "Cats sit for portraits only in memory.",
    image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Graphite style portrait of a cat watching from a window",
    gallery: [studioShots[1], studioShots[3]],
    leadDays: { min: 9, max: 15 },
    featured: false,
    publishedAt: "2026-03-30",
    reviews: reviewPool.Pets
  },
  {
    slug: "your-story-drawn",
    title: "Your Story, Drawn",
    category: "Custom",
    medium: "Your choice — graphite, charcoal or ink",
    basePrice: 12000,
    summary: "A fully bespoke commission: the subject, the scale and the story are yours.",
    description: "Your Story, Drawn is an open brief. It might be a house, a grandparent's shop, a childhood street or an heirloom. We plan the composition with you on a call, agree two thumbnail directions, then draw the final piece.",
    story: "This commission exists because of a faded 1970s photograph of a family home in Kerala that was later demolished. We rebuilt it at A2 with every window in the right place.",
    storyQuote: "Some stories need more than a face.",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=85",
    imageAlt: "A bespoke ART BAR commission photographed in the studio",
    gallery: [studioShots[0], studioShots[2]],
    leadDays: { min: 17, max: 26 },
    featured: false,
    publishedAt: "2026-01-28",
    reviews: reviewPool.Custom
  }
];

