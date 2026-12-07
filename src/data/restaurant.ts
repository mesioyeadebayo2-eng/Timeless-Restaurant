export interface OpeningHour {
  days: string;
  hours: string;
  shortDays: string;
}

export interface ServiceOption {
  id: string;
  title: string;
  detail: string;
}

export interface SocialLink {
  id: "instagram" | "facebook" | "tiktok";
  label: string;
  handle: string;
  /** Replace with the client's verified profile URL when ready. */
  href: string | null;
  isPlaceholder: boolean;
}

export interface MenuItem {
  id: string;
  name: string;
  categoryId: string;
  priceNaira: number | null;
  description: string;
  image?: string;
  featured?: boolean;
  note?: string;
}

export interface MenuCategory {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  roman: string;
  tagline: string;
}

export interface GalleryPhoto {
  id: string;
  src: string;
  alt: string;
  title: string;
  category: string;
  aspect: "portrait" | "square" | "tall";
}

export const RESTAURANT = {
  name: "TIMELESS RESTAURANT",
  shortName: "TIMELESS",
  locationShort: "Monyashau Community, Osogbo",
  address: "Monyashau Community, Jagun Onilo, Osogbo, Osun State, Nigeria",
  coordinates: {
    lat: 7.7573665,
    lng: 4.5929432,
  },
  phoneDisplay: "+234 916 742 5158",
  phoneHref: "tel:+2349167425158",
  whatsappHref:
    "https://wa.me/2349167425158?text=Hello%20Timeless%20Restaurant%2C%20I%20would%20like%20to%20make%20an%20enquiry.",
  googleMapsUrl:
    "https://www.google.com/maps/place/TIMELESS+RESTAURANT/@7.7573665,4.5929432,17z",
  googleMapsEmbedUrl:
    "https://maps.google.com/maps?q=7.7573665,4.5929432&z=16&output=embed",
  /** Replace once the restaurant confirms their official email address. */
  publicEmailNote: "Email inquiries routed via Brevo once live credentials are connected.",
  deliveryPlatformNote: "Local delivery available in Osogbo (including via Chowsify).",
  openingHoursSummary: "Mon–Wed & Fri–Sat 08:00–22:00 · Thu & Sun 10:00–22:00",
  openingHours: [
    { days: "Monday – Wednesday", shortDays: "Mon–Wed", hours: "8:00 AM – 10:00 PM" },
    { days: "Thursday", shortDays: "Thu", hours: "10:00 AM – 10:00 PM" },
    { days: "Friday – Saturday", shortDays: "Fri–Sat", hours: "8:00 AM – 10:00 PM" },
    { days: "Sunday", shortDays: "Sun", hours: "10:00 AM – 10:00 PM" },
  ] as OpeningHour[],
  services: [
    {
      id: "dine-in",
      title: "Dine-In Dining",
      detail: "Warm table service in Monyashau Community, Jagun Onilo, Osogbo.",
    },
    {
      id: "takeaway",
      title: "Takeaway & Pickup",
      detail: "Freshly packed meals, pastries, and drinks ready for pickup.",
    },
    {
      id: "delivery",
      title: "Local Delivery",
      detail: "Available within Osogbo through local delivery partners such as Chowsify.",
    },
    {
      id: "reservations",
      title: "Table Reservation Requests",
      detail: "Request a table ahead of your visit; confirmed directly by our team.",
    },
  ] as ServiceOption[],
  /**
   * Placeholder social links requested for prototype review.
   * Replace `href` with verified URLs and set `isPlaceholder: false` once supplied by the client.
   */
  socialLinks: [
    {
      id: "instagram",
      label: "Instagram",
      handle: "@timelessrestaurant_osogbo (Pending)",
      href: null,
      isPlaceholder: true,
    },
    {
      id: "facebook",
      label: "Facebook",
      handle: "Timeless Restaurant Osogbo (Pending)",
      href: null,
      isPlaceholder: true,
    },
    {
      id: "tiktok",
      label: "TikTok",
      handle: "@timelessosogbo (Pending)",
      href: null,
      isPlaceholder: true,
    },
  ] as SocialLink[],
} as const;

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: "main-dishes",
    slug: "main-dishes",
    name: "Main Dishes & Rice",
    shortName: "Mains & Rice",
    roman: "I",
    tagline: "Hearty Nigerian classics and spiced rice dishes cooked fresh daily.",
  },
  {
    id: "proteins-soups",
    slug: "proteins-soups",
    name: "Proteins & Soups",
    shortName: "Proteins & Soups",
    roman: "II",
    tagline: "Rich pepper stews, seasoned proteins, and traditional accompaniments.",
  },
  {
    id: "grill-fast-bites",
    slug: "grill-fast-bites",
    name: "Pizza, Burgers & Shawarma",
    shortName: "Burgers & Shawarma",
    roman: "III",
    tagline: "Flame-grilled burgers, toasted shawarma wraps, and sharing pizzas.",
  },
  {
    id: "small-chops-pastries",
    slug: "small-chops-pastries",
    name: "Small Chops & Pastries",
    shortName: "Small Chops",
    roman: "IV",
    tagline: "Crisp pastries, golden doughnuts, spring rolls, and sharing platters.",
  },
  {
    id: "desserts-parfaits",
    slug: "desserts-parfaits",
    name: "Desserts & Parfaits",
    shortName: "Desserts",
    roman: "V",
    tagline: "Chilled parfaits, fresh fruit bowls, and ice cream.",
  },
  {
    id: "drinks-beverages",
    slug: "drinks-beverages",
    name: "Drinks & Beverages",
    shortName: "Drinks",
    roman: "VI",
    tagline: "Chilled sodas, creamy yogurt drinks, fruit blends, and energy refreshers.",
  },
];

export const MENU_ITEMS: MenuItem[] = [
  // Main Dishes & Rice
  {
    id: "buryani",
    name: "Buryani",
    categoryId: "main-dishes",
    priceNaira: 3000,
    description: "Fragrant spiced rice dish served hot and richly seasoned.",
    featured: true,
  },
  {
    id: "fried-rice",
    name: "Fried Rice",
    categoryId: "main-dishes",
    priceNaira: 2500,
    description: "Classic Nigerian-style seasoned fried rice with mixed vegetables.",
    featured: true,
  },
  {
    id: "dankali",
    name: "Dankali (Chips)",
    categoryId: "main-dishes",
    priceNaira: 3500,
    description: "Crisp golden potato chips prepared fresh to order.",
  },
  {
    id: "jollof-rice",
    name: "Jollof Rice",
    categoryId: "main-dishes",
    priceNaira: null,
    description: "Smoky tomato-pepper rice prepared in the house kitchen.",
    note: "Ask in-house or call for portion pricing",
  },
  {
    id: "white-rice-stew",
    name: "White Rice & Nigerian Pepper Stew",
    categoryId: "main-dishes",
    priceNaira: null,
    description: "Steamed white rice paired with rich palm-and-pepper stew with assorted meat or fish.",
    image: "/images/dishes/pepper-stew.jpg",
    featured: true,
    note: "Ask in-house or call for portion pricing",
  },
  {
    id: "swallow-soups",
    name: "Swallow & Local Soups",
    categoryId: "main-dishes",
    priceNaira: null,
    description: "Traditional swallow selections served with freshly cooked Nigerian soups.",
    note: "Daily soup availability confirmed on request",
  },

  // Proteins & Soups
  {
    id: "chicken-protein",
    name: "Seasoned Chicken",
    categoryId: "proteins-soups",
    priceNaira: 2000,
    description: "Well-spiced chicken portion to pair with rice, chips, or stew.",
    featured: true,
  },
  {
    id: "egg-sauce",
    name: "Egg Sauce",
    categoryId: "proteins-soups",
    priceNaira: 1000,
    description: "Freshly sautéed tomato, onion, and pepper egg sauce.",
  },
  {
    id: "pepper-stew-pot",
    name: "Assorted Pepper Stew",
    categoryId: "proteins-soups",
    priceNaira: null,
    description: "Slow-simmered red pepper stew with tender ponmo, fish, and aromatic herbs.",
    image: "/images/dishes/pepper-stew.jpg",
    note: "Ask in-house or call for portion pricing",
  },

  // Pizza, Burgers & Shawarma
  {
    id: "pizza-large",
    name: "Pizza (Large)",
    categoryId: "grill-fast-bites",
    priceNaira: 10000,
    description: "Full-size oven-baked sharing pizza topped fresh to order.",
    featured: true,
  },
  {
    id: "crispy-chicken-burger",
    name: "Burger",
    categoryId: "grill-fast-bites",
    priceNaira: 3000,
    description: "Crispy golden patty, melted cheddar, red onion, crisp lettuce, and toasted sesame bun.",
    image: "/images/dishes/crispy-burger.jpg",
    featured: true,
  },
  {
    id: "shawarma-wrap",
    name: "Loaded Shawarma",
    categoryId: "grill-fast-bites",
    priceNaira: null,
    description: "Toasted flatbread wrapped around spiced chicken, sausage, crunchy slaw, and creamy sauce.",
    image: "/images/dishes/shawarma.jpg",
    featured: true,
    note: "Single & double fillings available — confirm price on order",
  },

  // Small Chops & Pastries
  {
    id: "small-chops-platter",
    name: "Small Chops & Plantain Platter",
    categoryId: "small-chops-pastries",
    priceNaira: null,
    description: "Golden fried plantain (dodo), spiced grilled meat, spring rolls, samosas, and pepper dip.",
    image: "/images/dishes/small-chops-platter.jpg",
    featured: true,
    note: "Platter pricing confirmed on request",
  },
  {
    id: "milky-doughnut",
    name: "Milky Doughnut",
    categoryId: "small-chops-pastries",
    priceNaira: 1500,
    description: "Soft glazed doughnut finished with a rich milky coating.",
  },
  {
    id: "slice-cake",
    name: "Slice Cake",
    categoryId: "small-chops-pastries",
    priceNaira: 1500,
    description: "Freshly baked sponge cake slice.",
  },
  {
    id: "meat-pie",
    name: "Meat Pie",
    categoryId: "small-chops-pastries",
    priceNaira: 1200,
    description: "Flaky golden pastry filled with seasoned minced beef and vegetables.",
  },
  {
    id: "normal-doughnut",
    name: "Classic Doughnut",
    categoryId: "small-chops-pastries",
    priceNaira: 700,
    description: "Light, pillowy everyday fried doughnut.",
  },
  {
    id: "yam-balls",
    name: "Yam Balls",
    categoryId: "small-chops-pastries",
    priceNaira: 700,
    description: "Crisp spiced mashed-yam bites.",
  },
  {
    id: "spring-rolls",
    name: "Spring Rolls",
    categoryId: "small-chops-pastries",
    priceNaira: 500,
    description: "Crispy golden pastry rolls with savory vegetable filling.",
  },
  {
    id: "cupcake",
    name: "Cupcake",
    categoryId: "small-chops-pastries",
    priceNaira: 500,
    description: "Individual soft-baked cupcake.",
  },

  // Desserts & Parfaits
  {
    id: "ice-cream",
    name: "Ice Cream",
    categoryId: "desserts-parfaits",
    priceNaira: 2500,
    description: "Chilled house ice cream serving.",
  },
  {
    id: "fruit-salad",
    name: "Fruit Salad",
    categoryId: "desserts-parfaits",
    priceNaira: 1500,
    description: "Fresh seasonal cut fruit medley.",
  },
  {
    id: "yogurt-parfait",
    name: "Fruit & Granola Yogurt Parfait",
    categoryId: "desserts-parfaits",
    priceNaira: null,
    description: "Layered creamy yogurt topped with crisp granola, grapes, apples, almonds, and cashews.",
    image: "/images/dishes/yogurt-parfait.jpg",
    featured: true,
    note: "Cup size pricing confirmed on order",
  },

  // Drinks & Beverages
  {
    id: "coconut-drink",
    name: "Coconut Drink",
    categoryId: "drinks-beverages",
    priceNaira: 2500,
    description: "Chilled refreshing coconut beverage.",
  },
  {
    id: "exotic",
    name: "Exotic Juice",
    categoryId: "drinks-beverages",
    priceNaira: 2500,
    description: "Chilled tropical fruit juice.",
  },
  {
    id: "viju",
    name: "Viju Milk Drink",
    categoryId: "drinks-beverages",
    priceNaira: 1200,
    description: "Chilled flavoured milk beverage.",
  },
  {
    id: "dudu",
    name: "Dudu",
    categoryId: "drinks-beverages",
    priceNaira: 1000,
    description: "Chilled refreshment bottle.",
  },
  {
    id: "cow-let",
    name: "Cow Let",
    categoryId: "drinks-beverages",
    priceNaira: 1000,
    description: "Chilled dairy beverage.",
  },
  {
    id: "canned-drinks",
    name: "Canned Soft Drinks",
    categoryId: "drinks-beverages",
    priceNaira: 900,
    description: "Assorted chilled canned sodas (including Fanta Can).",
  },
  {
    id: "fearless",
    name: "Fearless Energy Drink",
    categoryId: "drinks-beverages",
    priceNaira: 800,
    description: "Ice-cold energy drink.",
  },
  {
    id: "coke",
    name: "Coca-Cola",
    categoryId: "drinks-beverages",
    priceNaira: 700,
    description: "Chilled bottled Coca-Cola.",
  },
  {
    id: "fanta-sprite-bottle",
    name: "Fanta / Sprite (Bottle)",
    categoryId: "drinks-beverages",
    priceNaira: 700,
    description: "Chilled bottled Fanta or Sprite.",
  },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: "crispy-burger",
    src: "/images/dishes/crispy-burger.jpg",
    alt: "Crispy chicken burger with melted cheddar, red onion, and lettuce on a dark surface",
    title: "Crispy Chicken Burger",
    category: "Burgers & Grill",
    aspect: "tall",
  },
  {
    id: "pepper-stew",
    src: "/images/dishes/pepper-stew.jpg",
    alt: "Rich Nigerian pepper stew simmered with fish, ponmo, and fresh herbs",
    title: "Nigerian Pepper Stew",
    category: "Mains & Soups",
    aspect: "tall",
  },
  {
    id: "small-chops",
    src: "/images/dishes/small-chops-platter.jpg",
    alt: "Platter of fried plantain, seasoned meat, spring rolls, samosas, and pepper sauce",
    title: "Small Chops & Dodo Platter",
    category: "Small Chops",
    aspect: "portrait",
  },
  {
    id: "shawarma",
    src: "/images/dishes/shawarma.jpg",
    alt: "Toasted shawarma wraps stuffed with spiced chicken, sausage, vegetables, and creamy sauce",
    title: "Loaded Shawarma Wraps",
    category: "Burgers & Grill",
    aspect: "square",
  },
  {
    id: "yogurt-parfait",
    src: "/images/dishes/yogurt-parfait.jpg",
    alt: "Layered yogurt parfaits topped with fresh grapes, sliced apples, granola, and nuts",
    title: "Fruit & Granola Parfait",
    category: "Desserts & Parfaits",
    aspect: "portrait",
  },
];

export function formatNaira(amount: number | null): string {
  if (amount === null) return "Price on request";
  return `₦${amount.toLocaleString("en-NG")}`;
}
