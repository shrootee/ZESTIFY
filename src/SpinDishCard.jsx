/**
 * Presentational 3D carousel card.
 * `offset` is the card's continuous position relative to the centre card.
 */
export default function SpinDishCard({ dish, offset }) {
  const distance = Math.abs(offset);
  const isFocused = distance < 0.25;
  const scale = Math.max(0.54, 1 - distance * 0.17);
  const translateX = offset * 76;
  const translateZ = -Math.min(distance, 3) * 95;
  const rotateY = offset * 22;
  const opacity =
    distance > 2.45 ? Math.max(0, 1 - (distance - 2.45) * 1.8) : 1;
  const blur = distance > 1.3 ? Math.min(1.4, (distance - 1.3) * 0.8) : 0;

  return (
    <div
      aria-hidden={!isFocused}
      className="absolute left-1/2 top-1/2 w-[62vw] max-w-[240px] sm:w-[255px] sm:max-w-none md:w-[280px] lg:w-[300px]"
      style={{
        zIndex: Math.round(200 - distance * 20),
        opacity,
        filter: blur > 0 ? `blur(${blur}px)` : undefined,
        transform: `translate(-50%, -50%) translateX(${translateX}%) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
        transformStyle: "preserve-3d",
        willChange: "transform, opacity, filter",
      }}
    >
      <article
        className={`flex aspect-[4/5] w-full flex-col overflow-hidden rounded-[1.35rem] border bg-[#FFFEFB] ${
          isFocused
            ? "border-black/[0.08] shadow-[0_38px_75px_-30px_rgba(48,27,12,0.62)]"
            : "border-white/70 shadow-[0_26px_55px_-30px_rgba(48,27,12,0.48)]"
        }`}
      >
        <div className="relative min-h-0 flex-1 overflow-hidden bg-[#F3ECDF]">
          <img
            src={dish.image}
            alt={dish.name}
            draggable="false"
            className="h-full w-full object-cover"
          />

          <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.18em] text-white backdrop-blur-md">
            {dish.category}
          </span>

          <span
            aria-label={dish.isVeg ? "Vegetarian" : "Non-vegetarian"}
            title={dish.isVeg ? "Vegetarian" : "Non-vegetarian"}
            className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-md border border-white/80 bg-white/90 shadow-sm"
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                dish.isVeg ? "bg-emerald-600" : "bg-red-600"
              }`}
            />
          </span>
        </div>

        <div className="shrink-0 bg-[#FFFEFB] px-4 pb-4 pt-3">
          <p className="mb-1 truncate text-[8px] font-black uppercase tracking-[0.2em] text-zinc-400">
            {dish.tags[0]} · {dish.isSpicy ? "Spicy" : "Mellow"}
          </p>
          <h3 className="line-clamp-2 text-[17px] font-[1000] uppercase leading-[0.98] tracking-[-0.02em] text-zinc-900 md:text-[19px]">
            {dish.name}
          </h3>
        </div>
      </article>
    </div>
  );
}
