/**
 * Chef T Cakes & Pastry — business details and menu.
 *
 * Edit this file to update contact details, hours, social links, currency,
 * delivery fees, cake notice periods, language, and the product list.
 * Product prices are still sample values until the owner sends the real menu.
 *
 * Still waiting on the owner:
 * - delivery.feeXaf: leave null until a fee is confirmed. The site never calls delivery free.
 * - notice.customCakeDays / notice.weddingCakeDays: leave null until notice periods are confirmed.
 * - locale / frenchAvailable: keep English until the owner asks for a French version.
 */

export const bakery = {
  name: "Chef T Cakes & Pastry",
  shortName: "Chef T Cakes & Pastry",
  tagline: "Freshly baked for birthdays, weddings, and everyday joy.",
  city: "Buea, Cameroon",

  // Real contact details supplied by the owner.
  // Main number: calls and WhatsApp orders.
  phoneDisplay: "+237 653 975 140",
  phoneTel: "+237653975140",
  whatsappDigits: "237653975140",
  // Second line: tap-to-call only. Orders still go to the WhatsApp number above.
  phones: [
    {
      display: "+237 653 975 140",
      tel: "+237653975140",
      label: "Main line and WhatsApp orders",
    },
    {
      display: "+237 650 148 156",
      tel: "+237650148156",
      label: "Second line",
    },
  ],
  email: "fontherese6@gmail.com",

  addressLine: "Dirty South, Molyko",
  addressCity: "Buea, Cameroon",
  addressFull: "Dirty South, Molyko, Buea, Cameroon",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Dirty+South%2C+Molyko%2C+Buea%2C+Cameroon",
  timeZone: "Africa/Douala",
  timeZoneLabel: "WAT",

  hours: [
    { days: "Monday–Saturday", time: "Open 24 hours" },
    { days: "Sunday", time: "Closed" },
  ],
  closedWeekdays: [0],

  // PLACEHOLDER: every product price below is a sample value in XAF.
  currency: "XAF",
  currencyLabel: "FCFA",
  pricesArePlaceholder: true,

  /**
   * Social handles stay as the owner confirmed them, even after the site rename.
   * Instagram, Facebook, and TikTok profile URLs are confirmed.
   * - href: a search for that name, used only while profileUrl is empty
   * - profileUrl: exact profile URL. Facebook uses the owner's share link, without tracking parameters.
   */
  social: [
    {
      id: "instagram",
      label: "Instagram",
      displayName: "@magartherese",
      href: "https://www.instagram.com/explore/search/keyword/?q=Theresita%27s%20Pastries",
      profileUrl: "https://www.instagram.com/magartherese",
    },
    {
      id: "facebook",
      label: "Facebook",
      displayName: "Theresita's Pastries",
      href: "https://www.facebook.com/search/top/?q=Theresita%27s%20Pastries",
      profileUrl: "https://www.facebook.com/share/1JVxV7Htu2/",
    },
    {
      id: "tiktok",
      label: "TikTok",
      displayName: "@theresitapastries1",
      href: "https://www.tiktok.com/search?q=Theresita%27s%20Pastries",
      profileUrl: "https://www.tiktok.com/@theresitapastries1",
    },
  ],

  delivery: {
    area: "Buea",
    // OPEN: owner has not confirmed delivery areas or fees. null means "to be confirmed".
    feeXaf: null as number | null,
    feeNote: "The bakery confirms any delivery fee before accepting your order.",
    pickupNote: "Pickup: Dirty South, Molyko, Buea, Cameroon",
  },

  // OPEN: owner has not confirmed notice periods. null means no invented lead time.
  notice: {
    customCakeDays: null as number | null,
    weddingCakeDays: null as number | null,
  },

  // OPEN: owner has not said whether the site should also be in French.
  locale: "en" as "en" | "fr",
  frenchAvailable: false,

  customCake: {
    flavours: ["Vanilla", "Chocolate", "Red velvet", "Help me choose"],
    decorations: ["Flowers", "Simple and elegant", "Themed", "Help me choose"],
  },
} as const;

export type CategoryId =
  | "cakes"
  | "cupcakes"
  | "doughnuts"
  | "cookies"
  | "bread"
  | "treats"
  | "savoury";

export type OccasionId = "birthdays" | "weddings" | "celebrations" | "everyday";

export type ProductSize = {
  id: string;
  label: string;
  servings: string;
  /** PLACEHOLDER sample price in XAF. */
  priceXaf: number;
};

export type Product = {
  id: string;
  name: string;
  category: CategoryId;
  description: string;
  shortDescription: string;
  /** PLACEHOLDER sample price in XAF. Replace with the real price. */
  priceXaf: number;
  unit: string;
  image: string;
  alt: string;
  /** Bakery photos are the owner's own work. Sample photos are stand-ins. */
  photo: "bakery" | "sample";
  featured?: boolean;
  available: boolean;
  visible?: boolean;
  sortOrder?: number;
  occasions: OccasionId[];
  requiresOptions?: boolean;
  sizes?: ProductSize[];
  fillings?: string[];
  allowMessage?: boolean;
};

export const occasions: { id: OccasionId; label: string; blurb: string; image: string }[] = [
  { id: "birthdays", label: "Birthdays", blurb: "Make their day a little sweeter", image: "/images/creations/smiley-face.jpg" },
  { id: "weddings", label: "Weddings", blurb: "Cakes for your beautiful beginning", image: "/images/creations/butterfly-ombre.jpg" },
  { id: "celebrations", label: "Celebrations", blurb: "Treats made for sharing", image: "/images/creations/pink-drip-butterfly.jpg" },
  { id: "everyday", label: "Everyday treats", blurb: "Little joys for an ordinary day", image: "/images/creations/meat-pies.jpg" },
];

export const categories: { id: CategoryId | "all"; label: string; image: string }[] = [
  { id: "all", label: "All", image: "/images/creations/pink-drip-butterfly.jpg" },
  { id: "cakes", label: "Cakes", image: "/images/creations/smiley-face.jpg" },
  { id: "cupcakes", label: "Cupcakes", image: "/images/creations/red-rose-cupcakes.jpg" },
  { id: "savoury", label: "Savoury pastries", image: "/images/creations/meat-pies.jpg" },
  { id: "doughnuts", label: "Doughnuts", image: "/images/glazed-doughnuts.jpg" },
  { id: "cookies", label: "Cookies", image: "/images/choc-chip-cookies.jpg" },
  { id: "bread", label: "Bread", image: "/images/croissants.jpg" },
  { id: "treats", label: "Other sweet treats", image: "/images/creations/frosted-loaf-cakes.jpg" },
];

export const creations: { src: string; alt: string; caption: string }[] = [
  { src: "/images/creations/smiley-face.jpg", alt: "Round cake with a white buttercream face and red piped hair", caption: "Smiley face cake" },
  { src: "/images/creations/red-rose-cupcakes.jpg", alt: "Six red rosette cupcakes with pearls and gold sprinkles", caption: "Red rose cupcakes" },
  { src: "/images/creations/butterfly-ombre.jpg", alt: "Pink and purple ombre cake with a gold butterfly", caption: "Butterfly ombre cake" },
  { src: "/images/creations/pink-drip-butterfly.jpg", alt: "Pink drip cake with chocolate drip, butterflies and a cupcake topper", caption: "Pink drip butterfly cake" },
  { src: "/images/creations/meat-pies.jpg", alt: "Pile of baked meat pies with crimped edges", caption: "Meat pies" },
  { src: "/images/creations/frosted-loaf-cakes.jpg", alt: "Three frosted loaf cakes with buttercream, drizzle and cherries", caption: "Frosted loaf cakes" },
];

export const creationWidths: Record<string, number[]> = {
  "/images/creations/smiley-face.jpg": [480, 695],
  "/images/creations/red-rose-cupcakes.jpg": [480, 734],
  "/images/creations/butterfly-ombre.jpg": [480],
  "/images/creations/pink-drip-butterfly.jpg": [480, 960, 1200],
  "/images/creations/meat-pies.jpg": [480, 960, 1200],
  "/images/creations/frosted-loaf-cakes.jpg": [480, 700],
};

function cakeSizes(medium: number): ProductSize[] {
  return [
    { id: "small", label: "Small", servings: "6–8 servings", priceXaf: Math.max(1000, medium - 6000) },
    { id: "medium", label: "Medium", servings: "10–12 servings", priceXaf: medium },
    { id: "large", label: "Large", servings: "16–20 servings", priceXaf: medium + 8000 },
  ];
}

export const products: Product[] = [
  {
    id: "smiley-face-cake",
    name: "Smiley Face Cake",
    category: "cakes",
    description:
      "A fun birthday cake with a white buttercream face, a yellow nose, and red piped hair. Made for children and cheerful celebrations.",
    shortDescription: "White buttercream face with red piped hair.",
    priceXaf: 18000,
    unit: "whole cake",
    image: "/images/creations/smiley-face.jpg",
    alt: "Round cake with a white buttercream face and red piped hair",
    photo: "bakery",
    featured: true,
    available: true,
    occasions: ["birthdays", "celebrations"],
    requiresOptions: true,
    sizes: cakeSizes(18000),
    fillings: ["Vanilla buttercream", "Chocolate ganache"],
    allowMessage: true,
  },
  {
    id: "butterfly-ombre-cake",
    name: "Butterfly Ombre Cake",
    category: "cakes",
    shortDescription: "Pink-to-purple ombre cake with a gold butterfly.",
    description:
      "A pink-to-purple ombre cake finished with a gold butterfly, piped rosettes, and small white blossoms.",
    priceXaf: 24000,
    unit: "whole cake",
    image: "/images/creations/butterfly-ombre.jpg",
    alt: "Pink and purple ombre cake with a gold butterfly and piped rosettes",
    photo: "bakery",
    featured: true,
    available: true,
    occasions: ["birthdays", "celebrations", "weddings"],
    requiresOptions: true,
    sizes: cakeSizes(24000),
    fillings: ["Vanilla buttercream", "Chocolate ganache"],
    allowMessage: true,
  },
  {
    id: "pink-drip-butterfly-cake",
    name: "Pink Drip Butterfly Cake",
    category: "cakes",
    shortDescription: "Pink cake with chocolate drip, butterflies and a cupcake topper.",
    description:
      "A pink celebration cake with chocolate drip, butterfly toppers, and a cupcake on top. Happy birthday is piped across the top.",
    priceXaf: 22000,
    unit: "whole cake",
    image: "/images/creations/pink-drip-butterfly.jpg",
    alt: "Pink drip cake with chocolate drip, butterflies and a cupcake topper",
    photo: "bakery",
    featured: true,
    available: true,
    occasions: ["birthdays", "celebrations"],
    requiresOptions: true,
    sizes: cakeSizes(22000),
    fillings: ["Vanilla buttercream", "Chocolate ganache"],
    allowMessage: true,
  },
  {
    id: "frosted-loaf-cakes",
    name: "Frosted Loaf Cakes",
    category: "cakes",
    shortDescription: "Loaf cakes with piped buttercream, drizzle and cherries.",
    description:
      "Three frosted loaf cakes finished with piped buttercream, chocolate drizzle, sprinkles, and cherries.",
    priceXaf: 6000,
    unit: "loaf",
    image: "/images/creations/frosted-loaf-cakes.jpg",
    alt: "Three frosted loaf cakes with buttercream, drizzle and cherries",
    photo: "bakery",
    available: true,
    occasions: ["celebrations", "everyday"],
  },
  {
    id: "red-rose-cupcakes",
    name: "Red Rose Cupcakes",
    category: "cupcakes",
    shortDescription: "Red rosette cupcakes with pearls and gold sprinkles.",
    description:
      "Red rosette buttercream cupcakes finished with pearls and gold sprinkles. Sold as a box of 6.",
    priceXaf: 5500,
    unit: "box of 6",
    image: "/images/creations/red-rose-cupcakes.jpg",
    alt: "Six red rosette cupcakes with pearls and gold sprinkles",
    photo: "bakery",
    featured: true,
    available: true,
    occasions: ["birthdays", "celebrations"],
  },
  {
    id: "meat-pies",
    name: "Meat Pies",
    category: "savoury",
    shortDescription: "Baked hand pies with a golden crimped crust.",
    description:
      "Savoury baked meat pies with a golden crust and crimped edges. A handy pastry for sharing or packing.",
    priceXaf: 500,
    unit: "each",
    image: "/images/creations/meat-pies.jpg",
    alt: "Pile of baked meat pies with crimped edges",
    photo: "bakery",
    featured: true,
    available: true,
    occasions: ["everyday", "celebrations"],
  },
  {
    id: "chocolate-cupcakes",
    name: "Chocolate Cupcakes",
    category: "cupcakes",
    shortDescription: "Moist chocolate cupcakes with chocolate frosting.",
    description:
      "Moist chocolate cupcakes with a tall swirl of chocolate frosting. Sold as a box of 6.",
    priceXaf: 5000,
    unit: "box of 6",
    image: "/images/chocolate-cupcakes.jpg",
    alt: "Chocolate cupcakes with chocolate frosting on a cooling rack",
    photo: "sample",
    available: true,
    occasions: ["birthdays", "everyday"],
  },
  {
    id: "red-velvet-cupcakes",
    name: "Red Velvet Cupcakes",
    category: "cupcakes",
    shortDescription: "Red velvet cupcakes with cream cheese frosting.",
    description:
      "Red velvet cupcakes crowned with cream cheese frosting. Sold as a box of 6.",
    priceXaf: 5500,
    unit: "box of 6",
    image: "/images/red-velvet-cupcakes.jpg",
    alt: "Red velvet cupcake with cream cheese frosting",
    photo: "sample",
    available: true,
    occasions: ["birthdays", "celebrations"],
  },
  {
    id: "glazed-doughnuts",
    name: "Classic Glazed Doughnuts",
    category: "doughnuts",
    shortDescription: "Soft doughnuts with a light sugar glaze.",
    description:
      "Soft doughnuts with a light sugar glaze. A simple treat for breakfast or an afternoon visit. Box of 6.",
    priceXaf: 3500,
    unit: "box of 6",
    image: "/images/glazed-doughnuts.jpg",
    alt: "Stack of classic glazed doughnuts on a plate",
    photo: "sample",
    available: true,
    occasions: ["everyday", "celebrations"],
  },
  {
    id: "chocolate-doughnuts",
    name: "Chocolate Drizzle Doughnuts",
    category: "doughnuts",
    shortDescription: "Fluffy doughnuts with chocolate drizzle.",
    description:
      "Fluffy doughnuts finished with chocolate and white drizzle, plus a few sprinkles. Box of 6.",
    priceXaf: 4000,
    unit: "box of 6",
    image: "/images/chocolate-doughnuts.jpg",
    alt: "Stack of doughnuts with chocolate drizzle and sprinkles",
    photo: "sample",
    available: true,
    occasions: ["everyday", "celebrations"],
  },
  {
    id: "strawberry-doughnuts",
    name: "Strawberry Iced Doughnuts",
    category: "doughnuts",
    shortDescription: "Golden doughnuts with pink icing.",
    description:
      "Golden doughnuts with a pink strawberry-style icing. Bright, sweet, and made for sharing. Box of 6.",
    priceXaf: 4000,
    unit: "box of 6",
    image: "/images/strawberry-doughnuts.jpg",
    alt: "Doughnuts with pink icing on a cooling rack",
    photo: "sample",
    available: true,
    occasions: ["everyday", "birthdays"],
  },
  {
    id: "choc-chip-cookies",
    name: "Chocolate Chip Cookies",
    category: "cookies",
    shortDescription: "Buttery cookies with generous chocolate chips.",
    description:
      "Buttery cookies with generous chocolate chips. Soft in the centre, golden at the edges. Box of 12.",
    priceXaf: 4000,
    unit: "box of 12",
    image: "/images/choc-chip-cookies.jpg",
    alt: "Chocolate chip cookies stacked on a cloth",
    photo: "sample",
    available: true,
    occasions: ["everyday", "celebrations"],
  },
  {
    id: "chocolate-drizzle-cookies",
    name: "Chocolate Drizzle Cookies",
    category: "cookies",
    shortDescription: "Chocolate chip cookies finished with melted chocolate.",
    description:
      "Chocolate chip cookies finished with a pour of melted chocolate. A richer cookie for gifting. Box of 8.",
    priceXaf: 4500,
    unit: "box of 8",
    image: "/images/chocolate-drizzle-cookies.jpg",
    alt: "Stack of chocolate chip cookies with chocolate sauce poured over them",
    photo: "sample",
    available: true,
    occasions: ["everyday", "celebrations"],
  },
  {
    id: "white-bread",
    name: "Soft White Sandwich Loaf",
    category: "bread",
    shortDescription: "A tender white loaf for sandwiches and toast.",
    description:
      "A tender white loaf with a soft crumb, sliced for sandwiches and toast.",
    priceXaf: 1500,
    unit: "loaf",
    image: "/images/white-bread.jpg",
    alt: "Sliced soft white sandwich loaf on a wooden board",
    photo: "sample",
    available: true,
    occasions: ["everyday"],
  },
  {
    id: "seeded-bread",
    name: "Seeded Country Loaf",
    category: "bread",
    shortDescription: "A hearty loaf with seeds through the crumb.",
    description:
      "A hearty loaf with seeds through the crumb. Good with butter, soup, or breakfast.",
    priceXaf: 1800,
    unit: "loaf",
    image: "/images/seeded-bread.jpg",
    alt: "Sliced seeded country bread on a wooden board",
    photo: "sample",
    available: true,
    occasions: ["everyday"],
  },
  {
    id: "croissants",
    name: "Butter Croissants",
    category: "bread",
    shortDescription: "Flaky, golden croissants with a buttery centre.",
    description:
      "Flaky, golden croissants with a buttery centre. Pack of 4.",
    priceXaf: 3000,
    unit: "pack of 4",
    image: "/images/croissants.jpg",
    alt: "Fresh butter croissants on a wooden board",
    photo: "sample",
    available: true,
    occasions: ["everyday", "celebrations"],
  },
  {
    id: "cinnamon-rolls",
    name: "Cinnamon Rolls",
    category: "bread",
    shortDescription: "Soft rolls swirled with cinnamon and icing.",
    description:
      "Soft rolls swirled with cinnamon and finished with icing. Pack of 4.",
    priceXaf: 3500,
    unit: "pack of 4",
    image: "/images/cinnamon-rolls.jpg",
    alt: "Cinnamon rolls with icing in a baking dish",
    photo: "sample",
    available: true,
    occasions: ["everyday", "celebrations"],
  },
  {
    id: "macarons",
    name: "Macaron Assortment",
    category: "treats",
    shortDescription: "A box of delicate macarons in soft colours.",
    description:
      "A box of delicate macarons in soft colours. A pretty gift or a sweet finish to a celebration. Box of 8.",
    priceXaf: 6000,
    unit: "box of 8",
    image: "/images/macarons.jpg",
    alt: "Assorted pastel macarons",
    photo: "sample",
    available: true,
    occasions: ["celebrations", "weddings", "birthdays"],
  },
  {
    id: "berry-tarts",
    name: "Berry Tartlets",
    category: "treats",
    shortDescription: "Small tarts with a lattice crust and berry filling.",
    description:
      "Small tarts with a lattice crust and berry filling. Box of 4.",
    priceXaf: 5000,
    unit: "box of 4",
    image: "/images/berry-tarts.jpg",
    alt: "Berry tartlets with lattice pastry and fresh berries",
    photo: "sample",
    available: true,
    occasions: ["celebrations", "birthdays"],
  },
  {
    id: "lemon-tart",
    name: "Lemon Meringue Tart",
    category: "treats",
    shortDescription: "A bright lemon tart with toasted meringue.",
    description:
      "A bright lemon tart with toasted meringue. Sharp, sweet, and lovely after a meal.",
    priceXaf: 4500,
    unit: "whole tart",
    image: "/images/lemon-tart.jpg",
    alt: "Lemon meringue tart with a slice cut out",
    photo: "sample",
    available: true,
    occasions: ["celebrations", "everyday"],
  },
  {
    id: "chocolate-tart",
    name: "Chocolate Ganache Tart",
    category: "treats",
    shortDescription: "A chocolate tart with a smooth ganache top.",
    description:
      "A chocolate tart with a smooth ganache top, finished with fruit and pistachio.",
    priceXaf: 5000,
    unit: "whole tart",
    image: "/images/chocolate-tart.jpg",
    alt: "Chocolate ganache tart topped with fruit and pistachio",
    photo: "sample",
    available: true,
    occasions: ["celebrations", "everyday"],
  },
  {
    id: "banana-bread",
    name: "Banana Bread Loaf",
    category: "treats",
    shortDescription: "A moist banana loaf, ready to share.",
    description:
      "A moist banana loaf, sliced and ready to share with tea or coffee.",
    priceXaf: 2500,
    unit: "loaf",
    image: "/images/banana-bread.jpg",
    alt: "Sliced banana bread loaf on a wooden board",
    photo: "sample",
    available: true,
    occasions: ["everyday"],
  },
];

export function socialHref(link: (typeof bakery.social)[number]): string {
  return link.profileUrl.trim() || link.href;
}

export function getProduct(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

export function categoryLabel(id: CategoryId): string {
  return categories.find((category) => category.id === id)?.label ?? id;
}

export function occasionLabel(id: OccasionId): string {
  return occasions.find((occasion) => occasion.id === id)?.label ?? id;
}

export function webpSrc(image: string): string {
  return image.replace("/images/", "/images/webp/").replace(/\.jpg$/i, ".webp");
}

export function creationSrcSet(image: string, ext: "webp" | "avif"): string | undefined {
  const widths = creationWidths[image];
  if (!widths) return undefined;
  const stem = image.replace(/\.jpg$/i, "");
  return widths.map((width) => `${stem}-${width}.${ext} ${width}w`).join(", ");
}
