import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChefHat,
  ChevronDown,
  Dices,
  Flame,
  IndianRupee,
  Info,
  Leaf,
  MapPin,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  X,
} from "./icons";
import BottomNav from "./BottomNav";
import {
  FILTER_MOODS,
  INITIAL_FILTERS,
  SPIN_CUISINES,
  SPIN_DISHES,
  getEligibleDishes,
} from "./spinDishes";

const goldenYellow = "#FFC300";
const sunsetRed = "#FF4500";

const LOCATIONS = ["Pune", "Mumbai", "Bengaluru", "Delhi NCR", "Hyderabad"];

// The wheel is intentionally larger than the viewport so it feels like a
// giant arcade cabinet wheel seen up close.
const WHEEL_SIZE = "clamp(620px, 140vw, 2000px)";

const WHEEL_COLORS = [
  "#FFC300",
  "#FF6B35",
  "#FF4D8D",
  "#3ABEFF",
  "#B6E82F",
  "#A66CFF",
  "#00C2A8",
  "#FF8A00",
];

const CATEGORY_EMOJI = {
  Indian: "🍛",
  Asian: "🍜",
  Italian: "🍕",
  "Street Food": "🌮",
  Snacks: "🍟",
  Desserts: "🍩",
};

const MOOD_EMOJI = {
  Comfort: "🥰",
  "Cheat Meal": "😈",
  "Light & Fresh": "🌿",
  Celebration: "🎉",
  "Late Night": "🌙",
};

const ACTION_COPY = {
  take: {
    title: "Ordering isn't connected yet",
    body: "This flow is ready for live restaurant search and ordering once connected.",
  },
  make: {
    title: "Cooking mode isn't connected yet",
    body: "This flow is ready for ingredients and step-by-step cooking guidance once connected.",
  },
};

const FILTER_SHEETS = {
  price: {
    eyebrow: "Budget check",
    title: "How much are we spending?",
    options: [
      { value: null, label: "Any price", emoji: "💸" },
      { value: 100, label: "Under ₹100", emoji: "🪙" },
      { value: 200, label: "Under ₹200", emoji: "💵" },
      { value: 300, label: "Under ₹300", emoji: "💳" },
    ],
  },
  spice: {
    eyebrow: "Heat check",
    title: "Pick your spice level",
    options: [
      { value: null, label: "Any spice", emoji: "🍽️" },
      { value: "mild", label: "Mild & mellow", emoji: "😌" },
      { value: "spicy", label: "Spicy hot", emoji: "🔥" },
    ],
  },
  cuisine: {
    eyebrow: "Cuisine check",
    title: "Which kitchen are we raiding?",
    options: [
      { value: null, label: "All cuisines", emoji: "🌍" },
      ...SPIN_CUISINES.map((cuisine) => ({
        value: cuisine,
        label: cuisine,
        emoji: CATEGORY_EMOJI[cuisine] ?? "🍴",
      })),
    ],
  },
  mood: {
    eyebrow: "Mood check",
    title: "What's the vibe?",
    options: [
      { value: null, label: "Any mood", emoji: "🎲" },
      ...FILTER_MOODS.map((mood) => ({
        value: mood,
        label: mood,
        emoji: MOOD_EMOJI[mood] ?? "✨",
      })),
    ],
  },
};

// Short acceleration, long deceleration. Both position and velocity are
// continuous at ACCELERATION_END, and the curve settles at 1 with zero speed.
const ACCELERATION_END = 0.16;
const DECELERATION_POWER = 3.6;
const ACCELERATION =
  DECELERATION_POWER /
  (ACCELERATION_END *
    (2 * (1 - ACCELERATION_END) +
      DECELERATION_POWER * ACCELERATION_END));
const DECELERATION_SCALE =
  (1 - ACCELERATION * ACCELERATION_END ** 2) /
  (1 - ACCELERATION_END) ** DECELERATION_POWER;

function easeSpin(progress) {
  if (progress < ACCELERATION_END) {
    return ACCELERATION * progress * progress;
  }
  return 1 - DECELERATION_SCALE * (1 - progress) ** DECELERATION_POWER;
}

function prefersReducedMotion() {
  return Boolean(
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );
}

const chipBase =
  "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border-[3px] border-zinc-900 px-3.5 text-[10px] font-black uppercase tracking-[0.08em] transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:text-[11px]";
const chipIdle =
  "bg-white/90 text-zinc-800 shadow-[0_3px_0_rgba(26,26,26,0.25)] hover:-translate-y-0.5 hover:bg-white";
const chipActive =
  "bg-[#FFC300] text-zinc-900 shadow-[0_4px_0_#1A1A1A] -translate-y-0.5";

export default function SpinPage() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [location, setLocation] = useState("Pune");
  const [locationOpen, setLocationOpen] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [actionSheetOpen, setActionSheetOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null);
  const [filterSheet, setFilterSheet] = useState(null);

  const animationFrameRef = useRef(null);
  const spinningRef = useRef(false);
  const locationRef = useRef(null);
  const stageRef = useRef(null);
  const resultRef = useRef(null);
  const wheelRef = useRef(null);
  const rotationRef = useRef(0);

  const eligibleDishes = useMemo(() => getEligibleDishes(filters), [filters]);
  const eligibleCount = eligibleDishes.length;
  const hasActiveFilters = Boolean(
    filters.diet ||
      filters.price != null ||
      filters.spice ||
      filters.cuisine ||
      filters.mood,
  );

  const wheel = useMemo(() => {
    if (eligibleCount === 0) {
      return {
        background: goldenYellow,
        segmentAngle: 0,
        segWidthPct: 0,
      };
    }

    if (eligibleCount === 1) {
      return {
        background: WHEEL_COLORS[0],
        segmentAngle: 360,
        segWidthPct: 46,
      };
    }

    const colors = eligibleDishes.map(
      (_, index) => WHEEL_COLORS[index % WHEEL_COLORS.length],
    );
    if (colors[colors.length - 1] === colors[0]) {
      colors[colors.length - 1] = WHEEL_COLORS[1];
    }

    const segmentAngle = 360 / eligibleCount;
    const separator = Math.min(0.55, segmentAngle * 0.035);
    const stops = colors
      .map((color, index) => {
        const start = index * segmentAngle;
        const end = start + segmentAngle;
        return `${color} ${start}deg ${end - separator}deg, #1A1A1A ${
          end - separator
        }deg ${end}deg`;
      })
      .join(", ");

    return {
      // Segment 0 is centered at the top pointer, matching rotate(index * seg).
      background: `conic-gradient(from ${
        -segmentAngle / 2
      }deg, ${stops})`,
      segmentAngle,
      segWidthPct:
        eligibleCount === 2
          ? 40
          : Math.min(
              40,
              Math.max(9, 78 * Math.sin(Math.PI / eligibleCount)),
            ),
    };
  }, [eligibleDishes, eligibleCount]);

  // Keep the active pool warm so the fast wheel never stutters on image decode.
  useEffect(() => {
    eligibleDishes.forEach((dish) => {
      const preload = new Image();
      preload.src = dish.image;
    });
  }, [eligibleDishes]);

  useEffect(
    () => () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    if (!locationOpen) return undefined;
    const handlePointerDown = (event) => {
      if (!locationRef.current?.contains(event.target)) {
        setLocationOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setLocationOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [locationOpen]);

  useEffect(() => {
    if (!actionSheetOpen && !filterSheet) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setActionSheetOpen(false);
        setSelectedAction(null);
        setFilterSheet(null);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [actionSheetOpen, filterSheet]);

  useEffect(() => {
    if (!result) return undefined;
    const timeout = setTimeout(() => {
      const node = resultRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const bottomClearance = 128;
      const topClearance = 16;
      const available = window.innerHeight - bottomClearance - topClearance;
      const behavior = prefersReducedMotion() ? "auto" : "smooth";

      if (rect.height <= available) {
        // Sit the whole result panel just above the fixed bottom nav.
        const delta = rect.bottom - (window.innerHeight - bottomClearance);
        if (delta > 0) window.scrollBy({ top: delta, behavior });
      } else if (rect.bottom > window.innerHeight - bottomClearance) {
        // Tall panel on a short screen: bring its top up first, then let the
        // user scroll down through the dish and action buttons.
        const delta = rect.top - topClearance;
        if (delta > 0) window.scrollBy({ top: delta, behavior });
      }
    }, 180);
    return () => clearTimeout(timeout);
  }, [result]);

  const applyRotation = (value) => {
    rotationRef.current = value;
    if (wheelRef.current) {
      wheelRef.current.style.transform = `rotate(${value}deg)`;
    }
  };

  const clearOutcome = () => {
    setResult(null);
    setActionSheetOpen(false);
    setSelectedAction(null);
  };

  const updateFilters = (nextFilters) => {
    if (spinningRef.current) return;
    setFilters(nextFilters);
    applyRotation(0);
    clearOutcome();
  };

  const resetFilters = () => updateFilters({ ...INITIAL_FILTERS });

  const toggleDiet = (diet) => {
    updateFilters({
      ...filters,
      diet: filters.diet === diet ? null : diet,
    });
  };

  const chooseFilterValue = (value) => {
    if (!filterSheet || spinningRef.current) return;
    updateFilters({
      ...filters,
      [filterSheet]: value,
    });
    setFilterSheet(null);
  };

  const closeActionSheet = () => {
    setActionSheetOpen(false);
    setSelectedAction(null);
  };

  const spin = ({ scrollToWheel = false } = {}) => {
    if (spinningRef.current || eligibleDishes.length === 0) return;

    const pool = eligibleDishes;
    const poolSize = pool.length;
    const segmentAngle = 360 / poolSize;
    const reduceMotion = prefersReducedMotion();

    if (scrollToWheel) {
      stageRef.current?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "center",
      });
    }

    spinningRef.current = true;
    setSpinning(true);
    clearOutcome();

    const winnerIndex = Math.floor(Math.random() * poolSize);
    const startRotation = rotationRef.current;
    const currentNorm = ((startRotation % 360) + 360) % 360;
    const targetNorm =
      poolSize === 1
        ? 0
        : (((-winnerIndex * segmentAngle) % 360) + 360) % 360;

    // Always travel clockwise to the winning segment center under the pointer.
    let delta = targetNorm - currentNorm;
    if (delta <= 0.0001) delta += 360;

    const cycles = reduceMotion ? 1 : 5 + Math.floor(Math.random() * 3);
    const totalDelta = delta + cycles * 360;
    const targetRotation = startRotation + totalDelta;
    const duration = reduceMotion ? 520 : 3900 + Math.floor(Math.random() * 600);
    const startTime = performance.now();

    const frame = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const nextRotation = startRotation + totalDelta * easeSpin(progress);
      applyRotation(nextRotation);

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(frame);
        return;
      }

      animationFrameRef.current = null;
      applyRotation(targetRotation);

      // Resolve the dish from the exact segment that landed under the pointer.
      const landedIndex = ((Math.round(-targetRotation / segmentAngle) % poolSize) + poolSize) % poolSize;
      setResult(pool[landedIndex]);
      spinningRef.current = false;
      setSpinning(false);
    };

    animationFrameRef.current = requestAnimationFrame(frame);
  };

  const activeSheet = filterSheet ? FILTER_SHEETS[filterSheet] : null;
  const priceLabel = filters.price
    ? `Under ₹${filters.price}`
    : "Price";
  const spiceLabel =
    filters.spice === "spicy"
      ? "Spicy 🔥"
      : filters.spice === "mild"
        ? "Mild 😌"
        : "Spice";
  const cuisineLabel = filters.cuisine || "Cuisine";
  const moodLabel = filters.mood || "Mood";

  return (
    <div className="spin-arcade-bg relative min-h-screen w-full overflow-x-hidden pb-44 font-sans tracking-tight text-zinc-900">
      <header className="relative z-40 flex items-center justify-between gap-3 px-4 pb-2 pt-3 sm:px-6">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-2xl border-[3px] border-zinc-900 bg-[#FFC300] px-3 py-1.5 shadow-[3px_3px_0_#1A1A1A] -rotate-1">
            <span className="font-arcade text-xl leading-none tracking-tight sm:text-2xl">
              <span style={{ color: sunsetRed }}>ZEST</span>IFY
            </span>
            <span className="rounded-full border-2 border-zinc-900 bg-[#FF4D8D] px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.16em] text-white">
              Spin
            </span>
          </div>
        </div>

        <div ref={locationRef} className="relative">
          <button
            type="button"
            onClick={() => setLocationOpen((open) => !open)}
            aria-haspopup="listbox"
            aria-expanded={locationOpen}
            aria-label={`Choose location, currently ${location}`}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border-[3px] border-zinc-900 bg-white px-3 text-[10px] font-black uppercase tracking-[0.08em] text-zinc-800 shadow-[0_3px_0_#1A1A1A] transition-all active:translate-y-0.5 active:shadow-none"
          >
            <MapPin size={13} style={{ color: sunsetRed }} />
            {location}
            <ChevronDown
              size={13}
              className={`transition-transform ${
                locationOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {locationOpen && (
            <div
              role="listbox"
              aria-label="Choose a city"
              className="animate-fade-in absolute right-0 top-[calc(100%+0.5rem)] z-[80] w-52 rounded-2xl border-[3px] border-zinc-900 bg-[#FFFDF5] p-2 shadow-[4px_4px_0_#1A1A1A]"
            >
              <p className="px-3 pb-1 pt-1.5 text-[8px] font-black uppercase tracking-[0.2em] text-zinc-400">
                Choose city manually
              </p>
              {LOCATIONS.map((city) => (
                <button
                  key={city}
                  type="button"
                  role="option"
                  aria-selected={city === location}
                  onClick={() => {
                    setLocation(city);
                    setLocationOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-black uppercase tracking-wide transition-colors ${
                    city === location
                      ? "bg-[#FFC300] text-zinc-900"
                      : "text-zinc-600 hover:bg-[#FFF1B8]"
                  }`}
                >
                  {city}
                  {city === location && (
                    <Check size={14} style={{ color: sunsetRed }} />
                  )}
                </button>
              ))}
              <p className="mt-1 border-t-2 border-zinc-900/10 px-3 pb-1 pt-2 text-[8px] font-semibold leading-relaxed text-zinc-400">
                Manual selection only. Location detection is off.
              </p>
            </div>
          )}
        </div>
      </header>

      <section
        aria-label="Discovery filters"
        className="relative z-40 px-3 pb-1 sm:px-6"
      >
        <div
          className="flex items-center gap-2 overflow-x-auto pb-2 pt-1"
          style={{ scrollbarWidth: "none" }}
        >
          <button
            type="button"
            aria-pressed={filters.diet === "veg"}
            disabled={spinning}
            onClick={() => toggleDiet("veg")}
            className={`${chipBase} ${
              filters.diet === "veg"
                ? "border-zinc-900 bg-[#B6E82F] text-zinc-900 shadow-[0_4px_0_#1A1A1A] -translate-y-0.5"
                : chipIdle
            }`}
          >
            <Leaf size={14} />
            Veg
          </button>
          <button
            type="button"
            aria-pressed={filters.diet === "nonveg"}
            disabled={spinning}
            onClick={() => toggleDiet("nonveg")}
            className={`${chipBase} ${
              filters.diet === "nonveg"
                ? "border-zinc-900 bg-[#FF6B35] text-white shadow-[0_4px_0_#1A1A1A] -translate-y-0.5"
                : chipIdle
            }`}
          >
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full border-2 border-current bg-red-500"
            />
            Non-Veg
          </button>

          <button
            type="button"
            aria-haspopup="dialog"
            disabled={spinning}
            onClick={() => setFilterSheet("price")}
            className={`${chipBase} ${
              filters.price != null ? chipActive : chipIdle
            }`}
          >
            <IndianRupee size={14} />
            {priceLabel}
            <ChevronDown size={13} />
          </button>

          <button
            type="button"
            aria-haspopup="dialog"
            disabled={spinning}
            onClick={() => setFilterSheet("spice")}
            className={`${chipBase} ${
              filters.spice ? chipActive : chipIdle
            }`}
          >
            <Flame size={14} />
            {spiceLabel}
            <ChevronDown size={13} />
          </button>

          <button
            type="button"
            aria-haspopup="dialog"
            disabled={spinning}
            onClick={() => setFilterSheet("cuisine")}
            className={`${chipBase} ${
              filters.cuisine ? chipActive : chipIdle
            }`}
          >
            <span aria-hidden="true" className="text-sm leading-none">
              {filters.cuisine
                ? CATEGORY_EMOJI[filters.cuisine] ?? "🍴"
                : "🍴"}
            </span>
            {cuisineLabel}
            <ChevronDown size={13} />
          </button>

          <button
            type="button"
            aria-haspopup="dialog"
            disabled={spinning}
            onClick={() => setFilterSheet("mood")}
            className={`${chipBase} ${
              filters.mood ? chipActive : chipIdle
            }`}
          >
            <Sparkles size={14} />
            {moodLabel}
            <ChevronDown size={13} />
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              disabled={spinning}
              className="inline-flex h-10 shrink-0 items-center gap-1 rounded-full border-[3px] border-dashed border-zinc-900 bg-[#FFFDF5] px-3.5 text-[10px] font-black uppercase tracking-[0.08em] text-zinc-700 transition-colors hover:bg-[#FFE9A8] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={13} />
              Clear
            </button>
          )}

          <span
            aria-live="polite"
            className="ml-auto hidden h-10 shrink-0 items-center rounded-full border-[3px] border-zinc-900 bg-zinc-900 px-3.5 text-[10px] font-black uppercase tracking-[0.1em] text-[#FFC300] shadow-[0_3px_0_rgba(26,26,26,0.2)] xl:inline-flex"
          >
            {eligibleCount}/{SPIN_DISHES.length}
            <span className="hidden lg:inline">&nbsp;plates</span>
          </span>
        </div>
      </section>

      <main className="relative">
        <section
          ref={stageRef}
          aria-label="Food roulette"
          className="relative scroll-mt-4"
        >
          <p className="sr-only" role="status">
            {spinning
              ? "Spinning the giant food wheel."
              : result
                ? `Selected dish: ${result.name}.`
                : `${eligibleCount} dishes match the current filters.`}
          </p>

          {eligibleCount > 0 ? (
            <div
              className="relative w-full overflow-hidden select-none"
              style={{ height: "clamp(250px, calc(100svh - 330px), 560px)" }}
            >
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                <div
                  className="absolute left-1/2 top-0 h-[150%] w-[180%] -translate-x-1/2 opacity-35"
                  style={{
                    background:
                      "repeating-conic-gradient(from 0deg at 50% 20%, rgba(255,69,0,0.28) 0deg 7deg, transparent 7deg 14deg)",
                  }}
                />
                <span className="animate-sticker-wiggle absolute left-[4%] top-8 z-20 inline-block rotate-[-9deg] rounded-xl border-[3px] border-zinc-900 bg-[#FF4D8D] px-3 py-1.5 font-arcade text-base uppercase leading-none tracking-wide text-white shadow-[3px_3px_0_#1A1A1A] sm:text-xl">
                  Spin to win!
                </span>
                <span className="absolute right-[5%] top-36 z-20 hidden rotate-[7deg] rounded-full border-[3px] border-zinc-900 bg-[#00C2A8] px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.12em] text-white shadow-[3px_3px_0_#1A1A1A] sm:inline-block">
                  Hot &amp; fresh
                </span>
                <span className="absolute -left-2 bottom-16 z-20 rotate-[12deg] text-4xl drop-shadow-[2px_3px_0_rgba(26,26,26,0.35)] sm:text-5xl">
                  🍕
                </span>
                <span className="absolute -right-1 bottom-24 z-20 rotate-[-10deg] text-4xl drop-shadow-[2px_3px_0_rgba(26,26,26,0.35)] sm:text-5xl">
                  🌮
                </span>
                <span className="absolute right-[8%] top-12 z-20 rotate-[9deg] text-2xl drop-shadow-[2px_3px_0_rgba(26,26,26,0.3)] sm:text-3xl">
                  🌶️
                </span>
              </div>

              <div
                className="absolute left-1/2 top-[42px] -translate-x-1/2"
                style={{
                  "--wheel-size": WHEEL_SIZE,
                  width: "var(--wheel-size)",
                  height: "var(--wheel-size)",
                }}
              >
                {/* Thick golden arcade rim with lights */}
                <div
                  className="absolute inset-0 rounded-full border-[6px] border-zinc-900 shadow-[0_28px_46px_-12px_rgba(26,26,26,0.65)]"
                  style={{
                    background:
                      "radial-gradient(circle at 30% 16%, #FFF6B0 0%, #FFC300 34%, #FF9800 72%, #FF4500 100%)",
                  }}
                >
                  {Array.from({ length: 16 }).map((_, index) => (
                    <div
                      key={index}
                      className="absolute inset-0"
                      style={{
                        transform: `rotate(${index * 22.5 + 11.25}deg)`,
                      }}
                    >
                      <span className="absolute left-1/2 top-[1.1%] h-[1.7%] w-[1.7%] -translate-x-1/2 rounded-full border-2 border-zinc-900 bg-white shadow-[0_0_12px_rgba(255,255,255,0.95)]" />
                    </div>
                  ))}
                </div>

                {/* Rotating wheel disc */}
                <div
                  ref={wheelRef}
                  aria-hidden="true"
                  className="absolute overflow-hidden rounded-full border-[6px] border-zinc-900 will-change-transform"
                  style={{ inset: "3.1%", background: wheel.background }}
                >
                  <div
                    className="pointer-events-none absolute inset-0 rounded-full"
                    style={{
                      background:
                        "radial-gradient(circle at 50% 30%, rgba(255,255,255,0.25), transparent 38%, rgba(0,0,0,0.08) 64%, rgba(0,0,0,0.36) 100%)",
                    }}
                  />

                  {eligibleDishes.map((dish, index) => (
                    <div
                      key={dish.id}
                      className="pointer-events-none absolute inset-0"
                      style={{
                        transform: `rotate(${index * wheel.segmentAngle}deg)`,
                      }}
                    >
                      <div
                        className="absolute left-1/2 flex -translate-x-1/2 flex-col items-center text-center"
                        style={{
                          top: "4.6%",
                          width: `${wheel.segWidthPct}%`,
                        }}
                      >
                        <div
                          className="relative flex shrink-0 items-center justify-center"
                          style={{
                            width:
                              "min(82%, calc(var(--wheel-size) * 0.13))",
                          }}
                        >
                          <div
                            className="relative aspect-square w-full overflow-hidden rounded-full border-[3px] border-zinc-900 bg-[#FFE9A8] shadow-[0_5px_0_rgba(26,26,26,0.4)]"
                            style={{
                              transform: `rotate(${
                                index % 2 === 0 ? -5 : 5
                              }deg)`,
                            }}
                          >
                            <span
                              className="absolute inset-0 flex items-center justify-center"
                              style={{
                                fontSize:
                                  "clamp(14px, calc(var(--wheel-size) * 0.055), 44px)",
                              }}
                              aria-hidden="true"
                            >
                              {CATEGORY_EMOJI[dish.category] ?? "🍴"}
                            </span>
                            <img
                              src={dish.image}
                              alt=""
                              draggable="false"
                              loading="eager"
                              className="relative h-full w-full object-cover"
                            />
                          </div>
                          <span
                            className="absolute -bottom-1 -right-1 flex aspect-square w-[42%] items-center justify-center rounded-full border-2 border-zinc-900 bg-[#FFF7D6] shadow-[1px_2px_0_#1A1A1A]"
                            style={{
                              fontSize:
                                "clamp(8px, calc(var(--wheel-size) * 0.014), 18px)",
                            }}
                            aria-hidden="true"
                          >
                            {CATEGORY_EMOJI[dish.category] ?? "🍴"}
                          </span>
                        </div>
                        <span
                          className="mt-[5%] block max-w-full rounded-md border-2 border-white bg-zinc-900/90 px-1.5 py-0.5 text-center font-black uppercase leading-[1.05] tracking-tight text-white shadow-[0_2px_0_rgba(0,0,0,0.3)]"
                          style={{
                            fontSize:
                              "clamp(7px, calc(var(--wheel-size) * 0.0122), 15px)",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {dish.name}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Fixed centre hub */}
                <div className="pointer-events-none absolute left-1/2 top-1/2 z-20 flex h-[14%] w-[14%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[6px] border-zinc-900 bg-[#FFF7D6] shadow-[0_6px_0_rgba(26,26,26,0.4)]">
                  <span
                    aria-hidden="true"
                    style={{
                      fontSize:
                        "clamp(18px, calc(var(--wheel-size) * 0.045), 72px)",
                    }}
                  >
                    ⭐
                  </span>
                </div>
              </div>

              {/* Fixed top pointer */}
              <div
                className="pointer-events-none absolute left-1/2 top-0 z-30 -translate-x-1/2"
                aria-hidden="true"
              >
                <svg
                  width="62"
                  height="70"
                  viewBox="0 0 62 70"
                  className={spinning ? "animate-pulse" : ""}
                >
                  <path
                    d="M31 67 L7 14 Q4 5 14 5 H48 Q58 5 55 14 Z"
                    fill="#1A1A1A"
                    stroke="#1A1A1A"
                    strokeWidth="4"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M31 58 L13 16 Q11 11 17 11 H45 Q51 11 49 16 Z"
                    fill="#FF4500"
                  />
                  <path
                    d="M31 48 L19 21 Q18 18 22 18 H40 Q44 18 43 21 Z"
                    fill="#FFC300"
                  />
                  <circle cx="31" cy="13" r="3.5" fill="#FFF7D6" />
                </svg>
              </div>
            </div>
          ) : (
            <div className="px-5 py-10 sm:py-14">
              <div className="mx-auto max-w-md rounded-[2rem] border-[4px] border-zinc-900 bg-[#FFF7D6] p-7 text-center shadow-[8px_8px_0_#1A1A1A]">
                <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border-[3px] border-zinc-900 bg-[#FFC300] text-4xl shadow-[0_4px_0_#1A1A1A]">
                  🫠
                </div>
                <p className="font-arcade text-2xl uppercase leading-none text-zinc-900">
                  No plates in the pot!
                </p>
                <p className="mt-2 text-xs font-semibold leading-relaxed text-zinc-500">
                  Loosen a filter and give the giant wheel another chance.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 inline-flex h-12 items-center justify-center gap-2 rounded-2xl border-[3px] border-zinc-900 bg-[#FFC300] px-6 text-[11px] font-black uppercase tracking-[0.14em] text-zinc-900 shadow-[0_4px_0_#1A1A1A] active:translate-y-1 active:shadow-none"
                >
                  <RefreshCw size={15} />
                  Reset filters
                </button>
              </div>
            </div>
          )}

          <div className="relative z-30 -mt-1 flex flex-col items-center px-4 pb-2">
            <button
              type="button"
              onClick={() => spin()}
              disabled={spinning || eligibleCount === 0}
              className="group relative inline-flex min-h-[62px] w-full max-w-[340px] items-center justify-center gap-2.5 rounded-[1.6rem] border-[4px] border-zinc-900 px-6 font-arcade text-lg uppercase tracking-wide text-white shadow-[0_7px_0_#1A1A1A] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_9px_0_#1A1A1A] active:translate-y-1 active:shadow-[0_3px_0_#1A1A1A] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0 disabled:hover:shadow-[0_7px_0_#1A1A1A]"
              style={{
                background:
                  "linear-gradient(135deg, #FF8A00 0%, #FF4500 58%, #E11D48 100%)",
                textShadow: "0 2px 0 rgba(26,26,26,0.35)",
              }}
            >
              {spinning ? (
                <>
                  <RefreshCw size={22} className="animate-spin" />
                  Spinning...
                </>
              ) : (
                <>
                  <Dices size={22} />
                  Spin the wheel!
                </>
              )}
            </button>
            <p className="mt-2 text-center text-[10px] font-black uppercase tracking-[0.16em] text-zinc-700/75">
              {spinning
                ? "Round and round it goes..."
                : `${eligibleCount} plate${
                    eligibleCount === 1 ? "" : "s"
                  } in the pot`}
            </p>
          </div>
        </section>

        {result && (
          <section
            ref={resultRef}
            aria-labelledby="spin-result-title"
            className="animate-result-reveal px-4 pt-5 sm:px-6 sm:pt-8"
          >
            <div className="relative mx-auto max-w-3xl rotate-[-0.35deg] overflow-hidden rounded-[2rem] border-[4px] border-zinc-900 bg-[#FFFDF5] shadow-[8px_8px_0_#1A1A1A]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-[4px] border-zinc-900 bg-[#FFC300] px-4 py-2.5 sm:px-6">
                <span className="font-arcade text-lg uppercase leading-none tracking-wide text-zinc-900 sm:text-2xl">
                  Winner winner!
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border-[3px] border-zinc-900 bg-white px-3 py-1 text-[9px] font-black uppercase tracking-[0.14em] text-zinc-900 shadow-[0_2px_0_#1A1A1A]">
                  <Sparkles size={12} style={{ color: sunsetRed }} />
                  Fate picked this
                </span>
              </div>

              <div className="grid sm:grid-cols-[220px_1fr]">
                <div className="relative min-h-[200px] overflow-hidden border-b-[4px] border-zinc-900 bg-[#FFE9A8] sm:min-h-[260px] sm:border-b-0 sm:border-r-[4px]">
                  <img
                    src={result.image}
                    alt={result.name}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/55 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-xl border-[3px] border-zinc-900 bg-[#FFC300] px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.1em] text-zinc-900 shadow-[0_3px_0_#1A1A1A]">
                    <span>{CATEGORY_EMOJI[result.category] ?? "🍴"}</span>
                    {result.category}
                  </span>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.1em] ${
                        result.isVeg
                          ? "bg-[#B6E82F] text-zinc-900"
                          : "bg-[#FF6B35] text-white"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full border border-zinc-900 ${
                          result.isVeg ? "bg-green-700" : "bg-red-700"
                        }`}
                      />
                      {result.isVeg ? "Veg" : "Non-veg"}
                    </span>
                    {result.isSpicy && (
                      <span className="inline-flex items-center gap-1 rounded-full border-2 border-zinc-900 bg-[#FF4D8D] px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.1em] text-white">
                        <Flame size={12} />
                        Spicy
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-full border-2 border-zinc-900 bg-white px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.1em] text-zinc-900">
                      <IndianRupee size={11} />
                      {result.price}
                    </span>
                    <span className="inline-flex items-center rounded-full border-2 border-zinc-900 bg-[#3ABEFF] px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.1em] text-zinc-900">
                      {result.moods[0]}
                    </span>
                  </div>

                  <h2
                    id="spin-result-title"
                    className="font-arcade text-[clamp(1.8rem,7vw,2.8rem)] uppercase leading-[0.9] tracking-tight text-zinc-900"
                  >
                    {result.name}
                  </h2>
                  <p className="mt-2 text-xs font-semibold leading-relaxed text-zinc-600 sm:text-sm">
                    {result.description}
                  </p>
                  <p className="mt-3 text-[9px] font-black uppercase tracking-[0.16em] text-zinc-400">
                    {result.tags.join(" • ")}
                  </p>

                  <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAction(null);
                        setActionSheetOpen(true);
                      }}
                      className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl border-[3px] border-zinc-900 bg-[#FF4500] px-4 text-[11px] font-black uppercase tracking-[0.14em] text-white shadow-[0_5px_0_#1A1A1A] transition-all hover:-translate-y-0.5 active:translate-y-1 active:shadow-[0_2px_0_#1A1A1A]"
                    >
                      Crave It
                      <ArrowUpRight size={17} />
                    </button>
                    <button
                      type="button"
                      onClick={() => spin({ scrollToWheel: true })}
                      disabled={spinning}
                      className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl border-[3px] border-zinc-900 bg-[#FFC300] px-4 text-[11px] font-black uppercase tracking-[0.14em] text-zinc-900 shadow-[0_5px_0_#1A1A1A] transition-all hover:-translate-y-0.5 active:translate-y-1 active:shadow-[0_2px_0_#1A1A1A] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <RefreshCw
                        size={16}
                        className={spinning ? "animate-spin" : ""}
                      />
                      Spin Again
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        <p className="px-6 pb-4 pt-6 text-center text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-500">
          Curated dishes • indicative price bands, not live menus
        </p>
      </main>

      <BottomNav />

      {filterSheet && activeSheet && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="filter-sheet-title"
          className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4"
        >
          <button
            type="button"
            aria-label="Close filter options"
            onClick={() => setFilterSheet(null)}
            className="animate-backdrop-in absolute inset-0 bg-zinc-950/55 backdrop-blur-[2px]"
          />

          <div className="animate-sheet-up relative max-h-[86vh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] border-[4px] border-b-0 border-zinc-900 bg-[#FFF7D6] px-5 pb-8 pt-3 shadow-[0_-10px_0_rgba(26,26,26,0.25)] sm:rounded-[2rem] sm:border-b-4 sm:shadow-[8px_8px_0_#1A1A1A]">
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-zinc-900/30 sm:hidden" />

            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-500">
                  {activeSheet.eyebrow}
                </p>
                <h2
                  id="filter-sheet-title"
                  className="mt-1 font-arcade text-2xl uppercase leading-none text-zinc-900"
                >
                  {activeSheet.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setFilterSheet(null)}
                aria-label="Close filter options"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-[3px] border-zinc-900 bg-white text-zinc-900 shadow-[0_3px_0_#1A1A1A] active:translate-y-0.5 active:shadow-none"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {activeSheet.options.map((option) => {
                const isSelected = filters[filterSheet] === option.value;
                return (
                  <button
                    key={option.label}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => chooseFilterValue(option.value)}
                    className={`flex items-center justify-between gap-2 rounded-2xl border-[3px] px-4 py-3 text-left text-xs font-black uppercase tracking-wide transition-all active:scale-[0.98] ${
                      isSelected
                        ? "border-zinc-900 bg-[#FFC300] text-zinc-900 shadow-[0_4px_0_#1A1A1A]"
                        : "border-zinc-900/25 bg-white/85 text-zinc-700 hover:border-zinc-900 hover:bg-white"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="text-base" aria-hidden="true">
                        {option.emoji}
                      </span>
                      {option.label}
                    </span>
                    {isSelected && <Check size={17} className="shrink-0" />}
                  </button>
                );
              })}
            </div>

            <p className="mt-4 text-center text-[9px] font-bold uppercase tracking-[0.14em] text-zinc-500">
              Curated picks • indicative prices, not live menus
            </p>
          </div>
        </div>
      )}

      {actionSheetOpen && result && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="crave-sheet-title"
          className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4"
        >
          <button
            type="button"
            aria-label="Close Crave It sheet"
            onClick={closeActionSheet}
            className="animate-backdrop-in absolute inset-0 bg-zinc-950/55 backdrop-blur-[2px]"
          />

          <div className="animate-sheet-up relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] border-[4px] border-b-0 border-zinc-900 bg-[#FFF7D6] px-5 pb-8 pt-3 shadow-[0_-10px_0_rgba(26,26,26,0.25)] sm:rounded-[2rem] sm:border-b-4 sm:shadow-[8px_8px_0_#1A1A1A]">
            <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-zinc-900/30 sm:hidden" />

            <div className="mb-6 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border-[3px] border-zinc-900 bg-white shadow-[0_3px_0_#1A1A1A]">
                  <img
                    src={result.image}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <p className="mb-1 text-[8px] font-black uppercase tracking-[0.24em] text-zinc-500">
                    Crave It
                  </p>
                  <h2
                    id="crave-sheet-title"
                    className="font-arcade text-xl uppercase leading-none tracking-tight text-zinc-900 sm:text-2xl"
                  >
                    How will you take it?
                  </h2>
                  <p className="mt-1 text-[10px] font-black uppercase tracking-wide text-zinc-500">
                    {result.name}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeActionSheet}
                aria-label="Close"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-[3px] border-zinc-900 bg-white text-zinc-900 shadow-[0_3px_0_#1A1A1A] active:translate-y-0.5 active:shadow-none"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                aria-pressed={selectedAction === "take"}
                onClick={() => setSelectedAction("take")}
                className={`flex items-start gap-3 rounded-[1.4rem] border-[3px] p-4 text-left transition-all active:scale-[0.98] ${
                  selectedAction === "take"
                    ? "border-zinc-900 bg-[#FFC300] shadow-[0_4px_0_#1A1A1A]"
                    : "border-zinc-900/25 bg-white/85 hover:border-zinc-900 hover:bg-white"
                }`}
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 bg-[#FF6B35] text-white"
                  style={{ color: "white" }}
                >
                  <ShoppingBag size={19} />
                </span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2 text-[11px] font-black uppercase tracking-[0.14em] text-zinc-900">
                    Take It
                    <span className="rounded-full border border-zinc-900/40 bg-white/70 px-2 py-0.5 text-[7px] tracking-[0.14em] text-zinc-600">
                      Preview
                    </span>
                  </span>
                  <span className="mt-1.5 block text-xs font-semibold leading-relaxed text-zinc-600">
                    Find &amp; order this dish nearby.
                  </span>
                </span>
              </button>

              <button
                type="button"
                aria-pressed={selectedAction === "make"}
                onClick={() => setSelectedAction("make")}
                className={`flex items-start gap-3 rounded-[1.4rem] border-[3px] p-4 text-left transition-all active:scale-[0.98] ${
                  selectedAction === "make"
                    ? "border-zinc-900 bg-[#FFC300] shadow-[0_4px_0_#1A1A1A]"
                    : "border-zinc-900/25 bg-white/85 hover:border-zinc-900 hover:bg-white"
                }`}
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 bg-[#00C2A8] text-zinc-900"
                >
                  <ChefHat size={19} />
                </span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2 text-[11px] font-black uppercase tracking-[0.14em] text-zinc-900">
                    Make It
                    <span className="rounded-full border border-zinc-900/40 bg-white/70 px-2 py-0.5 text-[7px] tracking-[0.14em] text-zinc-600">
                      Preview
                    </span>
                  </span>
                  <span className="mt-1.5 block text-xs font-semibold leading-relaxed text-zinc-600">
                    Explore ingredients &amp; cooking.
                  </span>
                </span>
              </button>
            </div>

            {selectedAction && (
              <div
                role="status"
                className="animate-fade-in mt-4 flex items-start gap-3 rounded-[1.2rem] border-[3px] border-zinc-900 bg-white p-4 shadow-[0_3px_0_rgba(26,26,26,0.2)]"
              >
                <Info
                  size={16}
                  className="mt-0.5 shrink-0"
                  style={{ color: sunsetRed }}
                />
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.14em] text-zinc-800">
                    {ACTION_COPY[selectedAction].title}
                  </p>
                  <p className="mt-1 text-xs font-semibold leading-relaxed text-zinc-500">
                    {ACTION_COPY[selectedAction].body}
                  </p>
                </div>
              </div>
            )}

            <p className="mt-4 text-center text-[9px] font-black uppercase tracking-[0.14em] text-zinc-500">
              Flow preview only • no live orders or recipes yet
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
