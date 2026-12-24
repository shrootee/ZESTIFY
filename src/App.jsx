import { BrowserRouter, Routes, Route } from "react-router-dom";
import Homepage from "./HomePage";
import LoginPage from "./LoginPage";
import ReelPage from "./ReelPage";
import SearchPage from "./SearchPage";
import SpinPage from "./SpinPage";
import ExplorePage from "./ExplorePage";
import { useState , useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";
import CommentSection from './CommentSection';


function App() {
  const [user, setUser] = useState(null);
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  return (
    <BrowserRouter>

      {/* 🔥 ROUTES */}
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Homepage
                user={user}
                openLogin={() => setShowLogin(true)}
              />

              {showLogin && (
                <LoginPage
                  onClose={() => setShowLogin(false)}
                  sunsetRed="#ff4d4d"
                />
              )}
            </>
          }
        />

        <Route path="/reels" element={<ReelPage />} />
        <Route path="/reels/:id" element={<ReelPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/spin" element={<SpinPage />} />
        <Route path="/explore" element={<ExplorePage />} />

      </Routes>

    </BrowserRouter>
  );
}

export default App;