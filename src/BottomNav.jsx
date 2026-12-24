import { NavLink } from "react-router-dom";
import { Home, Film, Dices, Compass, Search } from "./icons";

const NAV_ITEMS = [
  { label: "Home", to: "/", icon: Home, end: true },
  { label: "Reels", to: "/reels", icon: Film },
  { label: "Spin", to: "/spin", icon: Dices },
  { label: "Explore", to: "/explore", icon: Compass },
  { label: "Search", to: "/search", icon: Search },
];

const goldenYellow = "#FFC300";

export default function BottomNav({ className = "" }) {
  return (
    <nav
      aria-label="Primary navigation"
      className={`fixed bottom-8 left-1/2 -translate-x-1/2 w-[92%] max-w-md h-20 bg-white/95 backdrop-blur-3xl rounded-[2.8rem] flex justify-around items-center px-2 z-[60] shadow-xl border border-orange-50 ${className}`}
    >
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const { label, to, end } = item;
        return (
          <NavLink
            key={to}
            to={to}
            end={end}
            aria-label={label}
            className={({ isActive }) =>
              `group flex flex-col items-center justify-center gap-1 flex-1 min-w-0 h-16 rounded-[1.8rem] transition-colors ${
                isActive ? "" : "text-zinc-400 hover:text-zinc-600"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`flex items-center justify-center w-10 h-9 rounded-2xl transition-colors ${
                    isActive ? "bg-[#FFC300]/15" : "group-hover:bg-orange-50"
                  }`}
                  style={isActive ? { color: goldenYellow } : undefined}
                >
                  <Icon
                    size={20}
                    strokeWidth={isActive ? 2.6 : 2}
                    fill={isActive && label === "Home" ? "currentColor" : "none"}
                  />
                </span>
                <span
                  className="text-[9px] leading-none font-black uppercase tracking-[0.12em]"
                  style={isActive ? { color: goldenYellow } : undefined}
                >
                  {label}
                </span>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}
