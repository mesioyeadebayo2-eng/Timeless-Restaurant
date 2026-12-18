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

export interface MenuVariation {
  id: string;
  name: string;
  priceNaira: number;
  available: boolean;
  isDefault?: boolean;
}

export interface MenuItem {
  id: string;
  name: string;
  categoryId: string;
  priceNaira: number;
  image: string | null;
  available: boolean;
  /** Optional verified description only; never invent unverified descriptions. */
  description?: string;
  variations?: MenuVariation[];
  archived?: boolean;
}

export interface MenuCategory {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  roman: string;
  description?: string;
  image?: string | null;
  sortOrder?: number;
  archived?: boolean;
}

export interface GalleryPhoto {
  id: string;
  src: string;
  alt: string;
  title: string;
  category: string;
}

export interface StoreSettings {
  takeawayFeeEnabled: boolean;
  takeawayFeeNaira: number;
  deliveryFeeNaira: number | null;
}

export const WHATSAPP_NUMBER = "2348060132269";

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const TAKEAWAY_CONTAINER_IMAGE = "/images/takeaway-container.jpg";

export const RESTAURANT = {
  name: "TIMELESS RESTAURANT",
  shortName: "TIMELESS",
  locationShort: "Monyashau Community, Osogbo",
  address: "Monyashau Community, Jagun Onilo, Osogbo, Osun State, Nigeria",
  coordinates: {
    lat: 7.7573665,
    lng: 4.5929432,
  },
  /** Google Maps primary phone (hidden inside Call Us buttons; never displayed visibly). */
  phoneDisplay: "+234 916 742 5158",
  phoneHref: "tel:+2349167425158",
  whatsappBaseUrl: `https://wa.me/${WHATSAPP_NUMBER}`,
  whatsappEnquiryHref: buildWhatsAppUrl(
    "Hello TIMELESS RESTAURANT, I have a general enquiry."
  ),
  whatsappReservationHref: buildWhatsAppUrl(
    "Hello TIMELESS RESTAURANT, I would like to request a table reservation (subject to confirmation)."
  ),
  whatsappOrderHelpHref: buildWhatsAppUrl(
    "Hello TIMELESS RESTAURANT, I would like to place or check on a food order."
  ),
  googleMapsUrl:
    "https://www.google.com/maps/place/TIMELESS+RESTAURANT/@7.7569077,4.5783084,17z/",
  googleMapsEmbedUrl:
    "https://maps.google.com/maps?q=7.7573665,4.5929432&z=16&output=embed",
  openingHoursSummary: "Open 24 Hours Everyday (Mon – Sun)",
  openingHours: [
    { days: "Monday – Sunday", shortDays: "Everyday", hours: "Open 24 Hours" },
  ] as OpeningHour[],
  services: [
    {
      id: "dine-in",
      title: "Dine-In",
      detail: "Dine in at Monyashau Community, Jagun Onilo, Osogbo.",
    },
    {
      id: "pickup",
      title: "Pickup",
      detail: "Order ahead and pick up directly at the restaurant.",
    },
    {
      id: "delivery",
      title: "Delivery",
      detail: "Local delivery requests within Osogbo.",
    },
    {
      id: "reservations",
      title: "Reservation Requests",
      detail: "Submit a table request online; confirmed directly by our team.",
    },
  ] as ServiceOption[],
} as const;

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  takeawayFeeEnabled: false,
  takeawayFeeNaira: 300,
  deliveryFeeNaira: null,
};

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: "rice-and-main-dishes",
    slug: "rice-and-main-dishes",
    name: "Rice and Main Dishes",
    shortName: "Rice & Mains",
    roman: "I",
  },
  {
    id: "swallow",
    slug: "swallow",
    name: "Swallow",
    shortName: "Swallow",
    roman: "II",
  },
  {
    id: "proteins",
    slug: "proteins",
    name: "Proteins",
    shortName: "Proteins",
    roman: "III",
  },
  {
    id: "snacks",
    slug: "snacks",
    name: "Snacks",
    shortName: "Snacks",
    roman: "IV",
  },
  {
    id: "shawarma",
    slug: "shawarma",
    name: "Shawarma",
    shortName: "Shawarma",
    roman: "V",
  },
  {
    id: "soups",
    slug: "soups",
    name: "Soups",
    shortName: "Soups",
    roman: "VI",
  },
  {
    id: "sides-and-combos",
    slug: "sides-and-combos",
    name: "Sides & Combos",
    shortName: "Sides & Combos",
    roman: "VII",
  },
];

export const MENU_ITEMS: MenuItem[] = [
  // Rice and Main Dishes
  {
    id: "jollof-rice",
    name: "Jollof Rice",
    categoryId: "rice-and-main-dishes",
    priceNaira: 500,
    image: "/images/dishes/jollof-rice.jpg",
    available: true,
  },
  {
    id: "fried-rice",
    name: "Fried Rice",
    categoryId: "rice-and-main-dishes",
    priceNaira: 500,
    image: "/images/dishes/fried-rice.jpg",
    available: true,
  },
  {
    id: "rice-and-beans",
    name: "Rice and Beans",
    categoryId: "rice-and-main-dishes",
    priceNaira: 500,
    image: "/images/dishes/rice-and-beans.jpg",
    available: true,
  },
  {
    id: "porridge",
    name: "Porridge",
    categoryId: "rice-and-main-dishes",
    priceNaira: 700,
    image: "/images/dishes/porridge.jpg",
    available: true,
  },
  {
    id: "pasta-spaghetti",
    name: "Pasta/Spaghetti",
    categoryId: "rice-and-main-dishes",
    priceNaira: 700,
    image: "/images/dishes/pasta-spaghetti.jpg",
    available: true,
  },

  // Swallow
  {
    id: "semo",
    name: "Semo",
    categoryId: "swallow",
    priceNaira: 300,
    image: "/images/dishes/semo.jpg",
    available: true,
  },
  {
    id: "eba",
    name: "Eba",
    categoryId: "swallow",
    priceNaira: 300,
    image: "/images/dishes/eba.jpg",
    available: true,
  },
  {
    id: "amala",
    name: "Amala",
    categoryId: "swallow",
    priceNaira: 500,
    image: "/images/dishes/amala.jpg",
    available: true,
  },
  {
    id: "poundo",
    name: "Poundo",
    categoryId: "swallow",
    priceNaira: 500,
    image: "/images/dishes/poundo.jpg",
    available: true,
  },

  // Proteins
  {
    id: "beef",
    name: "Beef",
    categoryId: "proteins",
    priceNaira: 500,
    image: "/images/dishes/beef.jpg",
    available: true,
  },
  {
    id: "egg",
    name: "Egg",
    categoryId: "proteins",
    priceNaira: 400,
    image: "/images/dishes/egg.jpg",
    available: true,
  },
  {
    id: "titus-fish",
    name: "Titus Fish",
    categoryId: "proteins",
    priceNaira: 2000,
    image: "/images/dishes/titus-fish.jpg",
    available: true,
  },
  {
    id: "hake-fish",
    name: "Hake Fish",
    categoryId: "proteins",
    priceNaira: 2000,
    image: "/images/dishes/hake-fish.jpg",
    available: true,
  },
  {
    id: "chicken",
    name: "Chicken",
    categoryId: "proteins",
    priceNaira: 3000,
    image: "/images/dishes/chicken.jpg",
    available: true,
  },
  {
    id: "chicken-small-portion",
    name: "Chicken (Small Portion)",
    categoryId: "proteins",
    priceNaira: 1000,
    image: "/images/dishes/chicken-small-portion.jpg",
    available: true,
  },
  {
    id: "turkey",
    name: "Turkey",
    categoryId: "proteins",
    priceNaira: 3500,
    image: "/images/dishes/turkey.jpg",
    available: true,
  },

  // Snacks
  {
    id: "chicken-pie",
    name: "Chicken Pie",
    categoryId: "snacks",
    priceNaira: 1000,
    image: "/images/dishes/chicken-pie.jpg",
    available: true,
  },
  {
    id: "meat-pie",
    name: "Meat Pie",
    categoryId: "snacks",
    priceNaira: 1000,
    image: "/images/dishes/meat-pie.jpg",
    available: true,
  },
  {
    id: "doughnut",
    name: "Doughnut",
    categoryId: "snacks",
    priceNaira: 700,
    image: "/images/dishes/doughnut.jpg",
    available: true,
  },
  {
    id: "sausage-roll",
    name: "Sausage Roll",
    categoryId: "snacks",
    priceNaira: 1000,
    image: "/images/dishes/sausage-roll.jpg",
    available: true,
  },

  // Shawarma
  {
    id: "double-sausage-shawarma",
    name: "Double Sausage Shawarma",
    categoryId: "shawarma",
    priceNaira: 3500,
    image: "/images/dishes/double-sausage-shawarma.jpg",
    available: true,
  },
  {
    id: "single-sausage-shawarma",
    name: "Single Sausage Shawarma",
    categoryId: "shawarma",
    priceNaira: 3000,
    image: "/images/dishes/single-sausage-shawarma.jpg",
    available: true,
  },

  // Soups (Free by default; editable to paid anytime in /admin)
  {
    id: "ewedu-soup",
    name: "Ewedu Soup",
    categoryId: "soups",
    priceNaira: 0,
    image: "/images/dishes/ewedu-soup.jpg",
    available: true,
  },
  {
    id: "vegetable-soup",
    name: "Vegetable Soup",
    categoryId: "soups",
    priceNaira: 0,
    image: "/images/dishes/vegetable-soup.jpg",
    available: true,
  },
  {
    id: "egusi-soup",
    name: "Egusi Soup",
    categoryId: "soups",
    priceNaira: 0,
    image: "/images/dishes/egusi-soup.jpg",
    available: true,
  },

  // Sides & Combos
  {
    id: "salad",
    name: "Salad",
    categoryId: "sides-and-combos",
    priceNaira: 700,
    image: "/images/dishes/salad.jpg",
    available: true,
  },
  {
    id: "plantain",
    name: "Plantain",
    categoryId: "sides-and-combos",
    priceNaira: 100,
    image: "/images/dishes/plantain.jpg",
    available: true,
  },
  {
    id: "student-combo",
    name: "Student Combo",
    categoryId: "sides-and-combos",
    priceNaira: 2800,
    image: "/images/dishes/student-combo.jpg",
    available: true,
    description: "2 spoons of Jollof Rice, 1 spoon of Fried Rice, and one medium chicken",
  },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: "jollof-rice",
    src: "/images/dishes/jollof-rice.jpg",
    alt: "Smoky Nigerian Jollof Rice served with diced peppers and carrots",
    title: "Jollof Rice",
    category: "Rice and Main Dishes",
  },
  {
    id: "fried-rice",
    src: "/images/dishes/fried-rice.jpg",
    alt: "Nigerian fried rice with diced liver, sweetcorn, peas, carrots, and green beans",
    title: "Fried Rice",
    category: "Rice and Main Dishes",
  },
  {
    id: "rice-and-beans",
    src: "/images/dishes/rice-and-beans.jpg",
    alt: "Steamed white rice and Nigerian brown beans served in a clean white bowl",
    title: "Rice and Beans",
    category: "Rice and Main Dishes",
  },
  {
    id: "porridge",
    src: "/images/dishes/porridge.jpg",
    alt: "Rich Nigerian yam porridge garnished with fresh greens",
    title: "Porridge",
    category: "Rice and Main Dishes",
  },
  {
    id: "pasta-spaghetti",
    src: "/images/dishes/pasta-spaghetti.jpg",
    alt: "Steaming seasoned spaghetti with tomato pepper sauce and herbs",
    title: "Pasta/Spaghetti",
    category: "Rice and Main Dishes",
  },
  {
    id: "semo",
    src: "/images/dishes/semo.jpg",
    alt: "Smooth Semo swallow served fresh",
    title: "Semo",
    category: "Swallow",
  },
  {
    id: "eba",
    src: "/images/dishes/eba.jpg",
    alt: "Yellow Eba swallow portioned neatly",
    title: "Eba",
    category: "Swallow",
  },
  {
    id: "amala",
    src: "/images/dishes/amala.jpg",
    alt: "Freshly wrapped Amala portions in a white bowl on dark stone",
    title: "Amala",
    category: "Swallow",
  },
  {
    id: "poundo",
    src: "/images/dishes/poundo.jpg",
    alt: "Smooth white Poundo swallow wraps on a black plate",
    title: "Poundo",
    category: "Swallow",
  },
  {
    id: "beef",
    src: "/images/dishes/beef.jpg",
    alt: "Seared tender seasoned beef cuts",
    title: "Beef",
    category: "Proteins",
  },
  {
    id: "egg",
    src: "/images/dishes/egg.jpg",
    alt: "Hard-boiled eggs served on a dark plate",
    title: "Egg",
    category: "Proteins",
  },
  {
    id: "titus-fish",
    src: "/images/dishes/titus-fish.jpg",
    alt: "Titus (Atlantic mackerel) fish steaks simmered in pepper sauce",
    title: "Titus Fish",
    category: "Proteins",
  },
  {
    id: "hake-fish",
    src: "/images/dishes/hake-fish.jpg",
    alt: "Peppered Hake Fish simmered with onions and red pepper sauce",
    title: "Hake Fish",
    category: "Proteins",
  },
  {
    id: "chicken",
    src: "/images/dishes/chicken.jpg",
    alt: "Seasoned roasted chicken leg quarters",
    title: "Chicken",
    category: "Proteins",
  },
  {
    id: "chicken-small-portion",
    src: "/images/dishes/chicken-small-portion.jpg",
    alt: "Crispy fried chicken drumsticks and pieces",
    title: "Chicken (Small Portion)",
    category: "Proteins",
  },
  {
    id: "turkey",
    src: "/images/dishes/turkey.jpg",
    alt: "Peppered fried turkey wings on a dark wooden board",
    title: "Turkey",
    category: "Proteins",
  },
  {
    id: "chicken-pie",
    src: "/images/dishes/chicken-pie.jpg",
    alt: "Golden flaky Nigerian chicken pie cut open showing savoury chicken and vegetable filling",
    title: "Chicken Pie",
    category: "Snacks",
  },
  {
    id: "meat-pie",
    src: "/images/dishes/meat-pie.jpg",
    alt: "Golden baked Nigerian meat pies with classic crimped pastry edges",
    title: "Meat Pie",
    category: "Snacks",
  },
  {
    id: "doughnut",
    src: "/images/dishes/doughnut.jpg",
    alt: "Warm golden ring doughnuts dusted with sugar on a dark ceramic plate",
    title: "Doughnut",
    category: "Snacks",
  },
  {
    id: "sausage-roll",
    src: "/images/dishes/sausage-roll.jpg",
    alt: "Freshly baked flaky pastry sausage rolls",
    title: "Sausage Roll",
    category: "Snacks",
  },
  {
    id: "double-sausage-shawarma",
    src: "/images/dishes/double-sausage-shawarma.jpg",
    alt: "Double Sausage Shawarma cut open showing two sausages and spiced filling",
    title: "Double Sausage Shawarma",
    category: "Shawarma",
  },
  {
    id: "single-sausage-shawarma",
    src: "/images/dishes/single-sausage-shawarma.jpg",
    alt: "Single Sausage Shawarma wraps stacked with creamy sauce and spiced filling",
    title: "Single Sausage Shawarma",
    category: "Shawarma",
  },
  {
    id: "ewedu-soup",
    src: "/images/dishes/ewedu-soup.jpg",
    alt: "Fresh green Nigerian Ewedu soup served in a white ceramic bowl",
    title: "Ewedu Soup",
    category: "Soups",
  },
  {
    id: "vegetable-soup",
    src: "/images/dishes/vegetable-soup.jpg",
    alt: "Rich Nigerian leafy vegetable soup",
    title: "Vegetable Soup",
    category: "Soups",
  },
  {
    id: "egusi-soup",
    src: "/images/dishes/egusi-soup.jpg",
    alt: "Nigerian melon seed Egusi soup with leafy greens",
    title: "Egusi Soup",
    category: "Soups",
  },
  {
    id: "salad",
    src: "/images/dishes/salad.jpg",
    alt: "Fresh creamy coleslaw salad in a dark bowl",
    title: "Salad",
    category: "Sides & Combos",
  },
  {
    id: "plantain",
    src: "/images/dishes/plantain.jpg",
    alt: "Golden fried ripe plantain slices",
    title: "Plantain",
    category: "Sides & Combos",
  },
  {
    id: "student-combo",
    src: "/images/dishes/student-combo.jpg",
    alt: "Student Combo plate with two scoops of Jollof Rice, one scoop of Fried Rice, and one medium roasted chicken",
    title: "Student Combo",
    category: "Sides & Combos",
  },
];

export function formatNaira(amount: number | null): string {
  if (amount === null) return "To be confirmed";
  return `₦${amount.toLocaleString("en-NG")}`;
}

export function formatMenuPrice(priceNaira: number): string {
  if (priceNaira <= 0) return "Free";
  return `₦${priceNaira.toLocaleString("en-NG")}`;
}

export const FREE_ITEM_PAID_MEAL_MESSAGE =
  "Free soups must be ordered alongside a paid meal (such as Swallow or Rice). Please add a paid meal to continue.";

export function hasFreeItemsWithoutPaidMeal(
  items: ReadonlyArray<{ priceNaira: number }>
): boolean {
  return items.length > 0 && !items.some((item) => item.priceNaira > 0);
}

export function getActiveVariations(item: MenuItem): MenuVariation[] {
  return Array.isArray(item.variations) ? item.variations : [];
}

export function getDefaultVariation(item: MenuItem): MenuVariation | null {
  const vars = getActiveVariations(item);
  if (vars.length === 0) return null;
  return (
    vars.find((v) => v.isDefault && v.available) ??
    vars.find((v) => v.available) ??
    vars.find((v) => v.isDefault) ??
    vars[0]
  );
}

export function isItemOrderable(item: MenuItem): boolean {
  if (item.archived || !item.available) return false;
  const vars = getActiveVariations(item);
  if (vars.length === 0) return true;
  return vars.some((v) => v.available);
}

export function getDishPriceDisplay(item: MenuItem): string {
  const vars = getActiveVariations(item);
  if (vars.length === 0) return formatMenuPrice(item.priceNaira);
  const prices = vars.map((v) => v.priceNaira);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  if (min === max) return formatMenuPrice(min);
  return `${formatMenuPrice(min)} – ${formatMenuPrice(max)}`;
}

export function isExternalOrUploadImage(src: string | null | undefined): boolean {
  if (!src) return false;
  return (
    src.startsWith("http://") ||
    src.startsWith("https://") ||
    src.startsWith("data:") ||
    src.startsWith("/api/uploads/") ||
    src.startsWith("/uploads/")
  );
}

export function getRomanNumeral(index: number): string {
  const numerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  return numerals[index] ?? String(index + 1);
}
