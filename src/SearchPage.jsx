import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Flame, Search, Sparkles, UtensilsCrossed } from "./icons";
import BottomNav from "./BottomNav";

const goldenYellow = "#FFC300";
const sunsetRed = "#FF4500";

const TRENDING = ["Pizza", "Burger", "Momos", "Biryani", "Pasta"];
const CATEGORIES = [
  { label: "Pizza", emoji: "🍕" },
  { label: "Burger", emoji: "🍔" },
  { label: "Momos", emoji: "🥟" },
  { label: "Biryani", emoji: "🍛" },
  { label: "Desserts", emoji: "🍨" },
  { label: "Healthy", emoji: "🥗" },
];

export default function SearchPage({ goBack }) {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const handleBack = goBack || (() => navigate(-1));

  return (
    <div className="bg-white min-h-screen w-full pb-36 font-sans tracking-tight">
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-xl w-full px-5 pt-5 pb-4 shadow-sm border-b border-orange-100/50">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleBack}
            aria-label="Go back"
            className="w-11 h-11 flex-shrink-0 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center hover:bg-orange-100 transition-colors"
            style={{ color: sunsetRed }}
          >
            <ArrowLeft size={20} />
          </button>

          <div className="flex-1 flex items-center gap-2 px-4 py-3 rounded-2xl bg-zinc-50 border border-orange-100/70 focus-within:border-orange-300 focus-within:bg-white transition-colors">
            <Search size={18} className="text-zinc-400 flex-shrink-0" />
            <input
              type="search"
              placeholder="Search food..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search food"
              className="w-full bg-transparent outline-none text-sm font-semibold text-zinc-800 placeholder:text-zinc-400"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="text-[9px] font-black uppercase tracking-widest text-zinc-400 hover:text-zinc-600"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="px-5 pt-6">
        {search === "" ? (
          <>
            <section className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <Flame size={16} style={{ color: sunsetRed }} />
                <h3
                  className="text-[11px] font-black uppercase tracking-[0.2em]"
                  style={{ color: sunsetRed }}
                >
                  Trending
                </h3>
              </div>

              <div className="flex flex-wrap gap-2">
                {TRENDING.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setSearch(item.toLowerCase())}
                    className="px-4 py-2 rounded-full bg-orange-50 border border-orange-100 text-xs font-bold text-zinc-700 hover:bg-orange-100 hover:border-orange-200 transition-colors"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </section>

            <section>
              <div className="flex items-center gap-2 mb-4">
                <UtensilsCrossed size={16} style={{ color: goldenYellow }} />
                <h3
                  className="text-[11px] font-black uppercase tracking-[0.2em]"
                  style={{ color: sunsetRed }}
                >
                  Categories
                </h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {CATEGORIES.map((category) => (
                  <button
                    key={category.label}
                    type="button"
                    onClick={() => setSearch(category.label.toLowerCase())}
                    className="flex items-center gap-3 p-4 rounded-[1.5rem] bg-white border border-orange-100 shadow-sm hover:shadow-md hover:border-orange-200 active:scale-95 transition-all text-left"
                  >
                    <span className="text-2xl" aria-hidden="true">
                      {category.emoji}
                    </span>
                    <span className="text-xs font-black uppercase tracking-wide text-zinc-700">
                      {category.label}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </>
        ) : (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles size={16} style={{ color: goldenYellow }} />
              <h3
                className="text-[11px] font-black uppercase tracking-[0.2em]"
                style={{ color: sunsetRed }}
              >
                Results for &ldquo;{search}&rdquo;
              </h3>
            </div>

            <div className="rounded-[2rem] border border-dashed border-orange-200 bg-orange-50/30 p-8 text-center">
              <div
                className="w-14 h-14 rounded-3xl bg-white border border-orange-100 flex items-center justify-center mx-auto mb-4 shadow-sm"
                style={{ color: sunsetRed }}
              >
                <Search size={24} />
              </div>
              <p className="text-sm font-black uppercase tracking-tight text-zinc-700 mb-1">
                Craving {search}
              </p>
              <p className="text-xs font-semibold text-zinc-400 leading-relaxed">
                Food results aren&apos;t connected yet, but your search is
                ready for them.
              </p>
            </div>
          </section>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
