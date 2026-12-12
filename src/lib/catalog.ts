export interface Product {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  badge?: string;
  description: string;
  details: string[];
  image: string;
}

export interface SuitePiece {
  number: string;
  title: string;
  spec: string;
  description: string;
}

export const HERO_SUITE_PRODUCT: Product = {
  id: "pressed-botanical-suite",
  name: "The Pressed Botanical Suite",
  subtitle: "Complete 12-Piece Unboxing Set",
  price: 68,
  badge: "Flagship Suite",
  description:
    "Our signature presentation box housing mold-made cotton correspondence cards, dusty mauve deckle envelopes, turned brass sealing tools, raw habotai silk ribbon, and kiln-pressed florals.",
  details: [
    "6 × 300gsm deckle-edge cotton cards",
    "6 × hand-torn dusty mauve envelopes",
    "Solid brass Atelier Vellum crest stamp + letter opener",
    "Hand-dyed frayed silk ribbon & pressed botanicals",
  ],
  image: "/images/end-frame.jpg",
};

export const COLLECTION_PRODUCTS: Product[] = [
  HERO_SUITE_PRODUCT,
  {
    id: "heirloom-brass-wax-seal-kit",
    name: "Heirloom Brass Wax Seal Kit",
    subtitle: "Engraved Crest Stamp & Turned Opener",
    price: 36,
    badge: "Solid Brass",
    description:
      "Precision-engraved solid brass seal paired with a weighted brass letter opener and two sticks of supple botanical-grade sealing wax.",
    details: [
      "25mm deep-relief Atelier Vellum brass die",
      "Turned antique-finish solid brass handle",
      "2 × flexible mauve & beeswax sealing sticks",
    ],
    image: "/images/start-frame.jpg",
  },
  {
    id: "deckle-cotton-letter-set",
    name: "300gsm Deckle Cotton Letter Set",
    subtitle: "10 Handmade Cards & Mauve Envelopes",
    price: 28,
    badge: "Handmade Paper",
    description:
      "Thick, tactile 100% cotton rag sheets pulled one by one on traditional cylinder molds for luminous ink absorption without bleed-through.",
    details: [
      "10 × A2 300gsm warm alabaster cotton cards",
      "10 × matching dusty mauve deckle envelopes",
      "Fountain-pen & dip-nib friendly sizing",
    ],
    image: "/frames/frame_0035.webp",
  },
  {
    id: "frayed-silk-ribbon-trio",
    name: "Hand-Dyed Frayed Silk Ribbon Trio",
    subtitle: "3 × 3-Yard Spools in Linen, Mauve & Moss",
    price: 22,
    badge: "Natural Dye",
    description:
      "Pure habotai silk torn into slender strips, hand-frayed along each edge, and steeped in small-batch botanical dye baths for soft drape.",
    details: [
      "100% raw habotai silk, 1.25 in. wide",
      "9 total yards across 3 heirloom wooden spools",
      "Botanical hues: Warm Linen, Dusty Mauve, Sage Moss",
    ],
    image: "/frames/frame_0096.webp",
  },
];

export const SUITE_PIECES: SuitePiece[] = [
  {
    number: "01",
    title: "300gsm Cotton Cards",
    spec: "100% Cotton Rag · Four-Side Deckle",
    description:
      "Pulled in small batches and air-dried for a pillowy, letterpress-ready tooth that catches sidelight across every torn edge.",
  },
  {
    number: "02",
    title: "Dusty Mauve Envelopes",
    spec: "160gsm Pigmented Paper · Deep V-Flap",
    description:
      "Mineral-tinted mauve envelopes sized to frame each cotton card with generous margin and a crisp hand-creased seal point.",
  },
  {
    number: "03",
    title: "Heirloom Brass Hardware",
    spec: "Unlacquered Brass · Engraved Crest",
    description:
      "A weighty Atelier Vellum wax seal stamp and balanced blade opener milled from solid brass that develops a warm patina with age.",
  },
  {
    number: "04",
    title: "Pressed Florals & Silk Ribbon",
    spec: "Foraged Botanicals · Raw Habotai Silk",
    description:
      "Delicate preserved blooms paired with plant-dyed frayed silk ribbon to bind keepsake letters, vows, and heirloom invitations.",
  },
];
