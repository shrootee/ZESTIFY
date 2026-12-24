import { useState } from "react";
import { signOut } from "firebase/auth";
import { X, User, LogOut, LogIn, Sparkles } from "./icons";
import { auth } from "./firebase";

const sunsetRed = "#FF4500";

export default function ProfileModal({ user, onClose, onLogin }) {
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOut(auth);
      onClose();
    } catch (error) {
      console.error("Sign out error:", error);
      setSigningOut(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
      <button
        type="button"
        aria-label="Close profile"
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Profile"
        className="relative w-full sm:max-w-sm bg-white p-8 pt-6 rounded-t-[3.5rem] sm:rounded-[3rem] text-center shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="w-12 h-1.5 bg-zinc-100 rounded-full mx-auto mb-6 sm:hidden" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close profile"
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-zinc-50 text-zinc-500 flex items-center justify-center hover:bg-orange-50 hover:text-orange-600 transition-colors"
        >
          <X size={18} />
        </button>

        {user ? (
          <>
            <div className="w-24 h-24 rounded-[2rem] bg-orange-100 overflow-hidden mx-auto mb-4 border-4 border-orange-50 flex items-center justify-center">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || "Profile"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User size={36} style={{ color: sunsetRed }} />
              )}
            </div>

            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-zinc-400 mb-2">
              Your Profile
            </p>
            <h2
              className="text-2xl font-[1000] uppercase tracking-tighter mb-1"
              style={{ color: sunsetRed }}
            >
              {user.displayName || "Zestify Foodie"}
            </h2>
            {user.email && (
              <p className="text-xs font-semibold text-zinc-500 break-all mb-5">
                {user.email}
              </p>
            )}

            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-50 text-orange-600 text-[9px] font-black uppercase tracking-[0.18em] mb-7">
              <Sparkles size={12} />
              Signed in with Google
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="w-full py-4 rounded-3xl bg-zinc-900 text-white font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2.5 active:scale-95 transition-all shadow-xl disabled:opacity-60"
            >
              <LogOut size={16} />
              {signingOut ? "Signing out..." : "Sign out"}
            </button>
          </>
        ) : (
          <>
            <div
              className="w-20 h-20 rounded-3xl bg-orange-50 flex items-center justify-center mx-auto mb-5"
              style={{ color: sunsetRed }}
            >
              <User size={36} />
            </div>

            <h2
              className="text-2xl font-[1000] uppercase tracking-tighter mb-2"
              style={{ color: sunsetRed }}
            >
              Your Profile
            </h2>
            <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest leading-relaxed mb-7">
              Sign in to post reels, like your favourites, and join the Zestify
              community.
            </p>

            <button
              type="button"
              onClick={onLogin}
              className="w-full py-4 rounded-3xl bg-zinc-900 text-white font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2.5 active:scale-95 transition-all shadow-xl"
            >
              <LogIn size={16} />
              Sign in
            </button>
          </>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-5 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 hover:text-zinc-600 transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}
