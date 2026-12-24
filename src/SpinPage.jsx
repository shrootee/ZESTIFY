import { useEffect, useRef, useState } from "react";
import { Dices, RefreshCw, Sparkles, UtensilsCrossed } from "./icons";
import BottomNav from "./BottomNav";

const goldenYellow = "#FFC300";
const sunsetRed = "#FF4500";

const FOOD_OPTIONS = [
  { name: "Biryani", emoji: "🍛", note: "Slow-cooked, aromatic, and always a good idea." },
  { name: "Pizza", emoji: "🍕", note: "Cheesy comfort with a crispy crust." },
  { name: "Burger", emoji: "🍔", note: "Stacked, saucy, and made for a big bite." },
  { name: "Momos", emoji: "🥟", note: "Steamed or fried, best with spicy chutney." },
  { name: "Pasta", emoji: "🍝", note: "A creamy, carb-loaded pick-me-up." },
  { name: "Dosa", emoji: "🥞", note: "Crispy, golden, and perfect with chutney." },
  { name: "Ramen", emoji: "🍜", note: "A warm bowl of noodles and broth." },
  { name: "Dessert", emoji: "🍨", note: "Because every craving deserves a sweet finish." },
];

const SEGMENT_COLORS = [
  "#FFC300",
  "#FFF7E0",
  "#FF4500",
  "#FFF1EC",
  "#FFC300",
  "#FFF7E0",
  "#FF4500",
  "#FFF1EC",
];

const SEGMENT_ANGLE = 360 / FOOD_OPTIONS.length;

const wheelBackground = `conic-gradient(${SEGMENT_COLORS.map(
  (color, index) =>
    `${color} ${index * SEGMENT_ANGLE}deg ${(index + 1) * SEGMENT_ANGLE}deg`,
).join(", ")})`;

export default function SpinPage() {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSpin = () => {
    if (spinning) return;

    const selectedIndex = Math.floor(Math.random() * FOOD_OPTIONS.length);
    const selectedOption = FOOD_OPTIONS[selectedIndex];
    const segmentCenter = selectedIndex * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;

    setSpinning(true);
    setResult(null);

    setRotation((previous) => {
      const normalizedPrevious = ((previous % 360) + 360) % 360;
      const targetNormalized = (360 - segmentCenter) % 360;
      let delta = targetNormalized - normalizedPrevious;
      if (delta < 0) delta += 360;
      return previous + 360 * 5 + delta;
    });

    timerRef.current = setTimeout(() => {
      setResult(selectedOption);
      setSpinning(false);
    }, 4100);
  };

  return (
    <div className="bg-white min-h-screen w-full pb-36 font-sans tracking-tight">
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-xl w-full px-6 pt-6 pb-5 flex items-center justify-between shadow-sm border-b border-orange-100/50">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-zinc-400 mb-1">
            What should I eat?
          </p>
          <h1
            className="text-3xl font-[1000] tracking-tighter leading-none uppercase italic"
            style={{ color: sunsetRed }}
          >
            Spin<span style={{ color: goldenYellow }}>.</span>
          </h1>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center">
          <Dices size={22} style={{ color: sunsetRed }} />
        </div>
      </header>

      <main className="px-5 pt-8 flex flex-col items-center">
        <div className="text-center max-w-sm mb-8">
          <h2 className="text-2xl font-[1000] uppercase tracking-tighter leading-tight mb-2">
            Let fate pick your next bite
          </h2>
          <p className="text-xs font-semibold text-zinc-400 leading-relaxed">
            Tap the wheel and let Zestify choose a craving for you.
          </p>
        </div>

        <div className="relative w-[300px] h-[300px] sm:w-[340px] sm:h-[340px] mb-8">
          <div
            aria-hidden="true"
            className="absolute -top-2 left-1/2 -translate-x-1/2 z-30"
            style={{
              width: 0,
              height: 0,
              borderLeft: "12px solid transparent",
              borderRight: "12px solid transparent",
              borderTop: `22px solid ${sunsetRed}`,
              filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.18))",
            }}
          />

          <div
            role="img"
            aria-label="Food choice spinning wheel"
            className="relative w-full h-full rounded-full border-[10px] border-white shadow-2xl shadow-orange-500/20 overflow-hidden"
            style={{
              background: wheelBackground,
              transform: `rotate(${rotation}deg)`,
              transition: "transform 4s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            {FOOD_OPTIONS.map((option, index) => {
              const angle = index * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
              const darkText = index % 2 === 1;
              return (
                <div
                  key={option.name}
                  className="absolute inset-0 flex items-start justify-center pointer-events-none"
                  style={{ transform: `rotate(${angle}deg)` }}
                >
                  <div
                    className="mt-5 flex flex-col items-center"
                    style={{ transform: `rotate(${-angle}deg)` }}
                  >
                    <span className="text-xl leading-none" aria-hidden="true">
                      {option.emoji}
                    </span>
                    <span
                      className="mt-1 text-[10px] font-black uppercase tracking-wide"
                      style={{ color: darkText ? "#3f3f46" : "#ffffff" }}
                    >
                      {option.name}
                    </span>
                  </div>
                </div>
              );
            })}

            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-white border-4 border-orange-50 shadow-xl flex flex-col items-center justify-center"
              style={{ color: sunsetRed }}
            >
              <UtensilsCrossed size={24} />
              <span className="mt-1 text-[8px] font-black uppercase tracking-[0.18em] text-zinc-400">
                Zestify
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSpin}
          disabled={spinning}
          className="w-full max-w-sm py-4 rounded-3xl text-white font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2.5 shadow-xl shadow-orange-500/25 active:scale-95 transition-all disabled:opacity-70 disabled:active:scale-100"
          style={{ backgroundColor: sunsetRed }}
        >
          {spinning ? (
            <>
              <RefreshCw size={17} className="animate-spin" />
              Spinning...
            </>
          ) : (
            <>
              <Dices size={17} />
              Spin the wheel
            </>
          )}
        </button>

        <div className="w-full max-w-sm min-h-[148px] mt-6" aria-live="polite">
          {result ? (
            <div className="relative overflow-hidden rounded-[2rem] border border-orange-100 bg-orange-50/50 p-6 text-center shadow-sm">
              <Sparkles
                size={18}
                className="mx-auto mb-2"
                style={{ color: goldenYellow }}
              />
              <p className="text-[9px] font-black uppercase tracking-[0.25em] text-zinc-400 mb-1">
                Today&apos;s craving
              </p>
              <h3
                className="text-2xl font-[1000] uppercase tracking-tighter mb-1"
                style={{ color: sunsetRed }}
              >
                {result.emoji} {result.name}
              </h3>
              <p className="text-xs font-semibold text-zinc-500 leading-relaxed">
                {result.note}
              </p>
            </div>
          ) : (
            <div className="rounded-[2rem] border border-dashed border-orange-200 bg-orange-50/20 p-6 text-center">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">
                Your next craving will appear here
              </p>
            </div>
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
