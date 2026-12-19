export type Category = "mugs" | "bowls" | "vases" | "plates";
export type VesselShape = "mug" | "bowl" | "vase" | "plate" | "jug";

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: Category;
  shape: VesselShape;
  glaze: string;
  /** main glaze colour used by the SVG illustration */
  colour: string;
  /** darker tone for shading / rim */
  shade: string;
  /** tile background tint */
  tint: string;
  dimensions: string;
  capacity?: string;
  price: number;
  stock: number;
  blurb: string;
  detail: string;
  /** layout weight in the asymmetric grid */
  span: "wide" | "tall" | "standard";
}

export const FREE_SHIPPING_THRESHOLD = 2500;
export const FLAT_SHIPPING = 149;

export const products: Product[] = [
  {
    id: "ember-mug",
    sku: "SC-W14-01",
    name: "Ember Mug",
    category: "mugs",
    shape: "mug",
    glaze: "Iron rust",
    colour: "#b4552d",
    shade: "#7e3a1e",
    tint: "#f0e2d4",
    dimensions: "9 × 9.5 cm",
    capacity: "320 ml",
    price: 1450,
    stock: 14,
    blurb: "A two-finger handle and a rim that sits kindly on the lip.",
    detail:
      "Thrown a touch thicker at the base so it keeps heat through a slow morning. The iron glaze breaks rust-red where it thins over the throwing rings.",
    span: "standard",
  },
  {
    id: "ash-rice-bowl",
    sku: "SC-W14-02",
    name: "Ash Rice Bowl",
    category: "bowls",
    shape: "bowl",
    glaze: "Wood ash",
    colour: "#d9c7a7",
    shade: "#a68f68",
    tint: "#efe9dc",
    dimensions: "13 × 7 cm",
    capacity: "450 ml",
    price: 1650,
    stock: 9,
    blurb: "Sized for a generous serving of rice, soup or leftover sambar.",
    detail:
      "The ash glaze pools pale green-grey inside the bowl and stays matte outside, so it grips well in one hand. Foot ring is trimmed, never moulded.",
    span: "wide",
  },
  {
    id: "moss-bud-vase",
    sku: "SC-W14-03",
    name: "Moss Bud Vase",
    category: "vases",
    shape: "vase",
    glaze: "Moss celadon",
    colour: "#4a5240",
    shade: "#30382a",
    tint: "#e3e6da",
    dimensions: "7 × 14 cm",
    price: 1950,
    stock: 6,
    blurb: "For a single stem — a marigold, a sprig of curry leaf, whatever is near.",
    detail:
      "A narrow neck holds one or two stems upright without foam or wire. Celadon over dark clay gives the deep moss tone; no two firings match exactly.",
    span: "tall",
  },
  {
    id: "river-dinner-plate",
    sku: "SC-W14-04",
    name: "River Dinner Plate",
    category: "plates",
    shape: "plate",
    glaze: "River clay",
    colour: "#8a6f55",
    shade: "#5f4b38",
    tint: "#ece4d8",
    dimensions: "26 cm across",
    price: 2250,
    stock: 11,
    blurb: "A flat, generous plate with a hand-cut rim — made for thalis and pasta alike.",
    detail:
      "Rolled from a slab and finished on the wheel, so the rim keeps a soft irregularity. The unglazed foot is sanded smooth for wooden tables.",
    span: "standard",
  },
  {
    id: "hearth-vase",
    sku: "SC-W14-05",
    name: "Hearth Vase",
    category: "vases",
    shape: "vase",
    glaze: "Wood ash over iron",
    colour: "#9c5a36",
    shade: "#5e3520",
    tint: "#eee0d2",
    dimensions: "16 × 24 cm",
    price: 4850,
    stock: 3,
    blurb: "The largest piece of the firing. Ash ran down one side and stopped.",
    detail:
      "Thrown in two parts and joined at the shoulder. Holds a full bunch of flowers or stands well empty on a sideboard. Only three survived this firing intact.",
    span: "tall",
  },
  {
    id: "charcoal-espresso-pair",
    sku: "SC-W14-06",
    name: "Charcoal Espresso Cups, pair",
    category: "mugs",
    shape: "mug",
    glaze: "Charcoal tenmoku",
    colour: "#2e2a26",
    shade: "#17140f",
    tint: "#e6e1d8",
    dimensions: "6.5 × 6 cm each",
    capacity: "90 ml each",
    price: 1850,
    stock: 8,
    blurb: "Two small, dark cups for espresso or a strong decoction coffee.",
    detail:
      "Tenmoku glaze with iron crystals that catch the light at the rim. Sold as a pair, matched by eye at the glazing table rather than by measurement.",
    span: "standard",
  },
  {
    id: "soup-bowl-lid",
    sku: "SC-W14-07",
    name: "Winter Soup Bowl",
    category: "bowls",
    shape: "bowl",
    glaze: "Moss celadon",
    colour: "#5c6650",
    shade: "#3a4232",
    tint: "#e7eae0",
    dimensions: "15 × 8.5 cm",
    capacity: "600 ml",
    price: 2100,
    stock: 5,
    blurb: "Deep enough for rasam and rice together, with a lip that keeps it in.",
    detail:
      "Our widest bowl, made after customers kept asking for something between a soup bowl and a serving dish. Stacks neatly two-high in a small cupboard.",
    span: "wide",
  },
  {
    id: "sand-side-plate",
    sku: "SC-W14-08",
    name: "Sand Side Plate",
    category: "plates",
    shape: "plate",
    glaze: "Wood ash",
    colour: "#cbb58f",
    shade: "#9a8560",
    tint: "#f0eadd",
    dimensions: "19 cm across",
    price: 1250,
    stock: 17,
    blurb: "For toast, fruit, or the biscuits that go with evening tea.",
    detail:
      "A smaller companion to the River plate. The ash glaze fires sandy and matte, with speckles from the clay body showing through.",
    span: "standard",
  },
];

export function formatINR(amount: number): string {
  return "₹" + amount.toLocaleString("en-IN");
}

export function stockNote(stock: number): string {
  if (stock <= 0) return "Sold out — next firing";
  if (stock <= 3) return `Only ${stock} left`;
  if (stock <= 6) return `${stock} left`;
  return "In stock";
}
