/**
 * Curated Spin discovery pool.
 *
 * The schema is intentionally source-agnostic so live Swiggy dishes, images
 * and restaurant references can replace these records later without changing
 * the Spin UI or filter keys. `priceBand` is a coarse discovery bucket, not a
 * live menu price.
 */

export const PRICE_BAND = {
  UNDER_200: "under-200",
  ABOVE_200: "above-200",
};

export const FILTER_MOODS = [
  "Comfort",
  "Cheat Meal",
  "Light & Fresh",
  "Celebration",
  "Late Night",
];

export const INITIAL_FILTERS = {
  diet: null, // null | "veg" | "nonveg"
  price: null, // null | 100 | 200 | 300
  spice: null, // null | "mild" | "spicy"
  cuisine: null,
  mood: null,
};

const image = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;

const RAW_SPIN_DISHES = [
  {
    id: "hyderabadi-biryani",
    name: "Hyderabadi Biryani",
    description:
      "Long-grain rice layered with saffron, fried onions and slow-cooked masala, finished with fresh mint.",
    image: image("1589302168068-964664d93dc0"),
    category: "Indian",
    tags: ["Dum-cooked", "Aromatic"],
    isVeg: false,
    isSpicy: true,
    priceBand: PRICE_BAND.ABOVE_200,
    moods: ["Comfort", "Celebration", "Late Night"],
  },
  {
    id: "paneer-butter-masala",
    name: "Paneer Butter Masala",
    description:
      "Soft paneer folded into a velvety tomato-cashew gravy with a whisper of kasuri methi.",
    image: image("1603894584373-5ac82b2ae398"),
    category: "Indian",
    tags: ["Creamy", "Makhani"],
    isVeg: true,
    isSpicy: false,
    priceBand: PRICE_BAND.UNDER_200,
    moods: ["Comfort", "Celebration"],
  },
  {
    id: "smoky-dal-makhani",
    name: "Smoky Dal Makhani",
    description:
      "Black lentils simmered low and slow into a buttery, smoky finish.",
    image: image("1585937421612-70a008356fbe"),
    category: "Indian",
    tags: ["Slow-cooked", "Buttery"],
    isVeg: true,
    isSpicy: true,
    priceBand: PRICE_BAND.UNDER_200,
    moods: ["Comfort", "Late Night"],
  },
  {
    id: "steamed-idli-chutney",
    name: "Steamed Idli & Chutney",
    description:
      "Cloud-soft rice cakes served hot with coconut chutney and a bright lentil sambar.",
    image: image("1589301760014-d929f3979dbc"),
    category: "Indian",
    tags: ["Steamed", "South Indian"],
    isVeg: true,
    isSpicy: false,
    priceBand: PRICE_BAND.UNDER_200,
    moods: ["Comfort", "Light & Fresh"],
  },
  {
    id: "miso-corn-ramen",
    name: "Miso Corn Ramen",
    description:
      "Springy noodles in a savoury miso broth, topped with sweet corn and scallions.",
    image: image("1569718212165-3a8278d5f624"),
    category: "Asian",
    tags: ["Brothy", "Umami"],
    isVeg: true,
    isSpicy: false,
    priceBand: PRICE_BAND.ABOVE_200,
    moods: ["Comfort", "Late Night"],
  },
  {
    id: "chilli-oil-dumplings",
    name: "Chilli Oil Dumplings",
    description:
      "Pleated dumplings glistening with chilli oil, toasted garlic and scallions.",
    image: image("1563245372-f21724e3856d"),
    category: "Asian",
    tags: ["Steamed", "Chilli Oil"],
    isVeg: true,
    isSpicy: true,
    priceBand: PRICE_BAND.UNDER_200,
    moods: ["Late Night", "Cheat Meal"],
  },
  {
    id: "burnt-garlic-fried-rice",
    name: "Burnt Garlic Fried Rice",
    description:
      "Wok-tossed rice with crisp garlic, spring onion and a squeeze of lime.",
    image: image("1512058564366-18510be2db19"),
    category: "Asian",
    tags: ["Wok-tossed", "Garlicky"],
    isVeg: true,
    isSpicy: true,
    priceBand: PRICE_BAND.UNDER_200,
    moods: ["Comfort", "Late Night", "Cheat Meal"],
  },
  {
    id: "sesame-sushi-platter",
    name: "Sesame Sushi Platter",
    description:
      "Delicate rolls with fresh fillings, toasted sesame and a clean ginger-soy dip.",
    image: image("1579871494447-9811cf80d66c"),
    category: "Asian",
    tags: ["Delicate", "Fresh"],
    isVeg: false,
    isSpicy: false,
    priceBand: PRICE_BAND.ABOVE_200,
    moods: ["Light & Fresh", "Celebration"],
  },
  {
    id: "wood-fired-margherita",
    name: "Wood-fired Margherita",
    description:
      "Blistered crust, bright tomato and molten mozzarella with fresh basil.",
    image: image("1565299624946-b28f40a0ae38"),
    category: "Italian",
    tags: ["Crisp", "Cheesy"],
    isVeg: true,
    isSpicy: false,
    priceBand: PRICE_BAND.ABOVE_200,
    moods: ["Comfort", "Cheat Meal", "Celebration"],
  },
  {
    id: "truffle-mushroom-pasta",
    name: "Truffle Mushroom Pasta",
    description:
      "Silky pasta tossed with earthy mushrooms, parmesan and a mellow truffle note.",
    image: image("1473093295043-cdd812d0e601"),
    category: "Italian",
    tags: ["Silky", "Earthy"],
    isVeg: true,
    isSpicy: false,
    priceBand: PRICE_BAND.ABOVE_200,
    moods: ["Comfort", "Celebration"],
  },
  {
    id: "chilli-arrabbiata-penne",
    name: "Chilli Arrabbiata Penne",
    description:
      "Penne in a tangy tomato-chilli sauce with garlic, basil and a fiery finish.",
    image: image("1621996346565-e3dbc646d9a9"),
    category: "Italian",
    tags: ["Tangy", "Fiery"],
    isVeg: true,
    isSpicy: true,
    priceBand: PRICE_BAND.UNDER_200,
    moods: ["Late Night", "Comfort", "Cheat Meal"],
  },
  {
    id: "mushroom-pesto-flatbread",
    name: "Mushroom Pesto Flatbread",
    description:
      "Thin, crisp flatbread layered with basil pesto, mushrooms and melted cheese.",
    image: image("1513104890138-7c749659a591"),
    category: "Italian",
    tags: ["Crisp", "Herby"],
    isVeg: true,
    isSpicy: false,
    priceBand: PRICE_BAND.UNDER_200,
    moods: ["Comfort", "Celebration"],
  },
  {
    id: "loaded-cheeseburger",
    name: "Loaded Cheeseburger",
    description:
      "A stacked, saucy burger with melted cheese, crunchy lettuce and pickles.",
    image: image("1568901346375-23c9450c58cd"),
    category: "Street Food",
    tags: ["Stacked", "Saucy"],
    isVeg: false,
    isSpicy: false,
    priceBand: PRICE_BAND.UNDER_200,
    moods: ["Cheat Meal", "Late Night"],
  },
  {
    id: "smoky-paneer-tacos",
    name: "Smoky Paneer Tacos",
    description:
      "Charred paneer tucked into warm tortillas with crunchy slaw and zesty salsa.",
    image: image("1565299585323-38d6b0865b47"),
    category: "Street Food",
    tags: ["Zesty", "Handheld"],
    isVeg: true,
    isSpicy: true,
    priceBand: PRICE_BAND.UNDER_200,
    moods: ["Late Night", "Cheat Meal"],
  },
  {
    id: "pav-bhaji",
    name: "Pav Bhaji",
    description:
      "Buttery spiced vegetable mash with toasted pav and crunchy onion.",
    image: image("1606491956689-2ea866880c84"),
    category: "Street Food",
    tags: ["Buttery", "Street Classic"],
    isVeg: true,
    isSpicy: true,
    priceBand: PRICE_BAND.UNDER_200,
    moods: ["Comfort", "Late Night", "Cheat Meal"],
  },
  {
    id: "peri-peri-grilled-chicken",
    name: "Peri-Peri Grilled Chicken",
    description:
      "Flame-grilled chicken lacquered with smoky, fiery peri-peri glaze.",
    image: image("1626074353765-517a681e40be"),
    category: "Street Food",
    tags: ["Charred", "Smoky"],
    isVeg: false,
    isSpicy: true,
    priceBand: PRICE_BAND.ABOVE_200,
    moods: ["Cheat Meal", "Late Night", "Celebration"],
  },
  {
    id: "rainbow-grain-bowl",
    name: "Rainbow Grain Bowl",
    description:
      "Wholesome grains, roasted vegetables and greens with a bright herby dressing.",
    image: image("1546069901-ba9599a7e63c"),
    category: "Snacks",
    tags: ["Wholesome", "Crunchy"],
    isVeg: true,
    isSpicy: false,
    priceBand: PRICE_BAND.ABOVE_200,
    moods: ["Light & Fresh"],
  },
  {
    id: "charred-garden-salad",
    name: "Charred Garden Salad",
    description:
      "Crisp greens, colourful vegetables and a light citrus dressing.",
    image: image("1512621776951-a57141f2eefd"),
    category: "Snacks",
    tags: ["Crisp", "Bright"],
    isVeg: true,
    isSpicy: false,
    priceBand: PRICE_BAND.UNDER_200,
    moods: ["Light & Fresh"],
  },
  {
    id: "avocado-egg-smash",
    name: "Avocado Egg Smash",
    description:
      "Creamy avocado, soft egg and chilli flakes piled onto toasted sourdough.",
    image: image("1482049016688-2d3e1b311543"),
    category: "Snacks",
    tags: ["Creamy", "Chilli Flakes"],
    isVeg: true,
    isSpicy: true,
    priceBand: PRICE_BAND.UNDER_200,
    moods: ["Light & Fresh", "Late Night"],
  },
  {
    id: "sea-salt-shoestring-fries",
    name: "Sea Salt Shoestring Fries",
    description:
      "Thin, golden fries finished with flaky sea salt and a light dusting of spice.",
    image: image("1541592106381-b31e9677c0e5"),
    category: "Snacks",
    tags: ["Crispy", "Sea Salt"],
    isVeg: true,
    isSpicy: false,
    priceBand: PRICE_BAND.UNDER_200,
    moods: ["Cheat Meal", "Late Night"],
  },
  {
    id: "buttermilk-pancake-stack",
    name: "Buttermilk Pancake Stack",
    description:
      "Fluffy pancakes with maple syrup, a melting butter pat and fresh berries.",
    image: image("1567620905732-2d1ec7ab7445"),
    category: "Desserts",
    tags: ["Fluffy", "Maple"],
    isVeg: true,
    isSpicy: false,
    priceBand: PRICE_BAND.UNDER_200,
    moods: ["Comfort", "Celebration"],
  },
  {
    id: "rainbow-gelato-scoops",
    name: "Rainbow Gelato Scoops",
    description: "Colourful scoops of creamy gelato for a cold, joyful finish.",
    image: image("1563805042-7684c019e1cb"),
    category: "Desserts",
    tags: ["Cold", "Creamy"],
    isVeg: true,
    isSpicy: false,
    priceBand: PRICE_BAND.UNDER_200,
    moods: ["Celebration", "Late Night", "Comfort"],
  },
  {
    id: "double-chocolate-cake",
    name: "Double Chocolate Celebration Cake",
    description:
      "Deep chocolate layers wrapped in a rich cocoa frosting and chocolate curls.",
    image: image("1578985545062-69928b1d9587"),
    category: "Desserts",
    tags: ["Rich", "Cocoa"],
    isVeg: true,
    isSpicy: false,
    priceBand: PRICE_BAND.ABOVE_200,
    moods: ["Celebration", "Cheat Meal"],
  },
  {
    id: "glazed-donut-stack",
    name: "Glazed Donut Stack",
    description:
      "Pillowy donuts with glossy chocolate glaze and a scatter of rainbow sprinkles.",
    image: image("1551024601-bec78aea704b"),
    category: "Desserts",
    tags: ["Pillowy", "Glazed"],
    isVeg: true,
    isSpicy: false,
    priceBand: PRICE_BAND.UNDER_200,
    moods: ["Late Night", "Cheat Meal", "Celebration"],
  },
];

// Indicative menu prices used only for the discovery budget filter.
const DISH_PRICES = {
  "hyderabadi-biryani": 280,
  "paneer-butter-masala": 190,
  "smoky-dal-makhani": 170,
  "steamed-idli-chutney": 90,
  "miso-corn-ramen": 260,
  "chilli-oil-dumplings": 180,
  "burnt-garlic-fried-rice": 150,
  "sesame-sushi-platter": 320,
  "wood-fired-margherita": 290,
  "truffle-mushroom-pasta": 310,
  "chilli-arrabbiata-penne": 190,
  "mushroom-pesto-flatbread": 180,
  "loaded-cheeseburger": 160,
  "smoky-paneer-tacos": 140,
  "pav-bhaji": 95,
  "peri-peri-grilled-chicken": 270,
  "rainbow-grain-bowl": 230,
  "charred-garden-salad": 180,
  "avocado-egg-smash": 190,
  "sea-salt-shoestring-fries": 90,
  "buttermilk-pancake-stack": 170,
  "rainbow-gelato-scoops": 120,
  "double-chocolate-cake": 240,
  "glazed-donut-stack": 110,
};

export const SPIN_DISHES = RAW_SPIN_DISHES.map((dish) => ({
  ...dish,
  price: DISH_PRICES[dish.id],
}));

export const SPIN_CUISINES = [...new Set(SPIN_DISHES.map((dish) => dish.category))];

export function getEligibleDishes(filters = {}) {
  // Supports both the new filter shape and the previous veg/under200/spicy keys.
  const diet =
    filters.diet ??
    (filters.veg ? "veg" : filters.nonVeg ? "nonveg" : null);
  const maxPrice =
    filters.price ??
    (filters.under100
      ? 100
      : filters.under200
        ? 200
        : filters.under300
          ? 300
          : null);
  const spice =
    filters.spice ??
    (filters.spicy ? "spicy" : filters.mild ? "mild" : null);

  return SPIN_DISHES.filter((dish) => {
    if (diet === "veg" && !dish.isVeg) return false;
    if (diet === "nonveg" && dish.isVeg) return false;
    if (maxPrice != null && dish.price > maxPrice) return false;
    if (spice === "spicy" && !dish.isSpicy) return false;
    if (spice === "mild" && dish.isSpicy) return false;
    if (filters.cuisine && dish.category !== filters.cuisine) return false;
    if (filters.mood && !dish.moods.includes(filters.mood)) return false;
    return true;
  });
}
