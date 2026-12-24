import { useMemo, useState } from "react";
import { Compass, X } from "./icons";
import BottomNav from "./BottomNav";

const goldenYellow = "#FFC300";
const sunsetRed = "#FF4500";

const CATEGORIES = ["All", "Street Food", "Comfort", "Fresh", "Sweet"];

const DISHES = [
  {
    id: "pizza",
    title: "Wood-fired Pizza",
    category: "Comfort",
    tag: "Cheesy · Crispy",
    note: "Blistered crust, bubbling cheese, and your favourite toppings.",
    image:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "burger",
    title: "Loaded Burger",
    category: "Street Food",
    tag: "Stacked · Saucy",
    note: "A proper messy burger with all the fixings.",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "curry",
    title: "Spiced Curry Bowl",
    category: "Comfort",
    tag: "Warm · Aromatic",
    note: "Rich masala flavours made for rice, roti, or both.",
    image:
      "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "ramen",
    title: "Steaming Ramen",
    category: "Comfort",
    tag: "Brothy · Cozy",
    note: "Slurpable noodles in a savoury bowl of broth.",
    image:
      "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "sushi",
    title: "Sushi Platter",
    category: "Fresh",
    tag: "Clean · Delicate",
    note: "Neat little bites with rice, seaweed, and fresh fillings.",
    image:
      "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "pancakes",
    title: "Fluffy Pancakes",
    category: "Sweet",
    tag: "Sweet · Brunch",
    note: "Golden stacks with syrup, fruit, and a little indulgence.",
    image:
      "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "icecream",
    title: "Ice Cream Scoops",
    category: "Sweet",
    tag: "Cold · Creamy",
    note: "A colourful scoop for every kind of mood.",
    image:
      "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "salad",
    title: "Garden Bowl",
    category: "Fresh",
    tag: "Bright · Crunchy",
    note: "Leafy greens and colourful veggies with a light dressing.",
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "pasta",
    title: "Creamy Pasta",
    category: "Comfort",
    tag: "Silky · Satisfying",
    note: "A twirl of pasta coated in a rich, creamy sauce.",
    image:
      "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "tacos",
    title: "Street Tacos",
    category: "Street Food",
    tag: "Zesty · Handheld",
    note: "Bold fillings tucked into warm tortillas.",
    image:
      "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "grainbowl",
    title: "Rainbow Grain Bowl",
    category: "Fresh",
    tag: "Wholesome · Colourful",
    note: "Grains, greens, and roasted veggies in one happy bowl.",
    image:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "grill",
    title: "Charred Grill Plate",
    category: "Street Food",
    tag: "Smoky · Hearty",
    note: "Charred edges, bold spice, and plenty of flavour.",
    image:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80",
  },
];

export default function ExplorePage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedDish, setSelectedDish] = useState(null);

  const filteredDishes = useMemo(() => {
    if (activeCategory === "All") return DISHES;
    return DISHES.filter((dish) => dish.category === activeCategory);
  }, [activeCategory]);

  return (
    <div className="bg-white min-h-screen w-full pb-36 font-sans tracking-tight">
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-xl w-full px-6 pt-6 pb-5 flex items-center justify-between shadow-sm border-b border-orange-100/50">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-zinc-400 mb-1">
            A feast for the eyes
          </p>
          <h1
            className="text-3xl font-[1000] tracking-tighter leading-none uppercase italic"
            style={{ color: sunsetRed }}
          >
            Explore<span style={{ color: goldenYellow }}>.</span>
          </h1>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center">
          <Compass size={22} style={{ color: sunsetRed }} />
        </div>
      </header>

      <main className="px-4 pt-5">
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4" style={{ scrollbarWidth: "none" }}>
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.14em] border transition-all ${
                  active
                    ? "text-white border-transparent shadow-md"
                    : "text-zinc-500 border-orange-100 bg-orange-50/40 hover:bg-orange-50"
                }`}
                style={active ? { backgroundColor: sunsetRed } : undefined}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="flex items-end justify-between mb-3 px-1">
          <h2 className="text-[11px] font-black uppercase tracking-[0.2em]" style={{ color: sunsetRed }}>
            Food inspiration
          </h2>
          <span className="text-[10px] font-semibold text-zinc-400">
            {filteredDishes.length} dishes
          </span>
        </div>

        <div className="columns-2 md:columns-3 gap-3">
          {filteredDishes.map((dish, index) => (
            <button
              key={dish.id}
              type="button"
              onClick={() => setSelectedDish(dish)}
              className={`group relative block w-full mb-3 break-inside-avoid overflow-hidden rounded-[1.6rem] bg-orange-50 border border-orange-100 text-left shadow-sm hover:shadow-lg transition-all active:scale-[0.98] ${
                index % 3 === 0
                  ? "aspect-[4/5]"
                  : index % 3 === 1
                    ? "aspect-square"
                    : "aspect-[5/6]"
              }`}
            >
              <img
                src={dish.image}
                alt={dish.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <span className="inline-block px-2 py-0.5 rounded-full bg-white/90 text-[8px] font-black uppercase tracking-[0.14em] mb-1.5" style={{ color: sunsetRed }}>
                  {dish.category}
                </span>
                <h3 className="text-white text-sm font-black uppercase tracking-tight leading-tight drop-shadow">
                  {dish.title}
                </h3>
                <p className="text-white/70 text-[9px] font-semibold mt-0.5">
                  {dish.tag}
                </p>
              </div>
            </button>
          ))}
        </div>

        <p className="text-center text-[10px] font-semibold text-zinc-400 mt-6 px-6">
          Curated food photography for inspiration. Restaurant discovery is not
          connected here yet.
        </p>
      </main>

      {selectedDish && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
          <button
            type="button"
            aria-label="Close dish preview"
            onClick={() => setSelectedDish(null)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedDish.title}
            className="relative w-full sm:max-w-sm bg-white rounded-t-[2.5rem] sm:rounded-[2.5rem] overflow-hidden shadow-2xl"
          >
            <div className="relative aspect-[4/3] bg-orange-50">
              <img
                src={selectedDish.image}
                alt={selectedDish.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedDish(null)}
                aria-label="Close dish preview"
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/50 text-white backdrop-blur flex items-center justify-center hover:bg-black/70 transition-colors"
              >
                <X size={18} />
              </button>
              <span className="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-white/95 text-[9px] font-black uppercase tracking-[0.16em]" style={{ color: sunsetRed }}>
                {selectedDish.category}
              </span>
            </div>
            <div className="p-6">
              <h2
                className="text-2xl font-[1000] uppercase tracking-tighter mb-1"
                style={{ color: sunsetRed }}
              >
                {selectedDish.title}
              </h2>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-zinc-400 mb-3">
                {selectedDish.tag}
              </p>
              <p className="text-xs font-semibold text-zinc-500 leading-relaxed">
                {selectedDish.note}
              </p>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
