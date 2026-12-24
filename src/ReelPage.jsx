import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowLeft } from './icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { db, auth } from './firebase';
import { collection, query, orderBy, getDocs, doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import Card from './ReelCard';
import BottomNav from './BottomNav';
import LoginPage from "./LoginPage";
import { 
  doc as updateDocRef,
  updateDoc, 
  increment, 
  arrayUnion, 
  arrayRemove 
} from "firebase/firestore";

const ReelsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { goldenYellow, sunsetRed, reelId } = location.state || {};
  
  const [user, setUser] = useState(null);
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playingId, setPlayingId] = useState(null);
  const [muted, setMuted] = useState({});
  const [showLogin, setShowLogin] = useState(false);
  
  const containerRef = useRef(null);
  const scrollTimeout = useRef(null);

  // Listen to auth state changes
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsub();
  }, []);

  // Fetch reels - Clicked reel sabse upar, baaki neeche
  useEffect(() => {
    const fetchReels = async () => {
      try {
        setLoading(true);
        
        // Pehle saare reels fetch karo
        const q = query(collection(db, 'reels'), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        let allReels = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        if (reelId && allReels.length > 0) {
          // Check karo clicked reel exists ya nahi
          const clickedReelExists = allReels.find(r => r.id === reelId);
          
          if (clickedReelExists) {
            // Clicked reel ko pehle rakhna hai (sort karo)
            // Step 1: Clicked reel alag karo
            const clickedReel = allReels.find(r => r.id === reelId);
            // Step 2: Baaki reels filter karo (clicked reel ko hatao)
            const otherReels = allReels.filter(r => r.id !== reelId);
            // Step 3: Clicked reel ko sabse upar rakho, baaki neeche
            allReels = [clickedReel, ...otherReels];
          }
        }
        
        setReels(allReels);
        setCurrentIndex(0); // Hamesha pehle reel (clicked wali) se start
        
      } catch (err) {
        console.error("Error fetching reels:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReels();
  }, [reelId]);

  // Initialize mute state for all reels
  useEffect(() => {
    if (reels.length > 0) {
      const m = {};
      reels.forEach(r => (m[r.id] = true));
      setMuted(m);
    }
  }, [reels]);

  // Handle video playback when current index changes
  useEffect(() => {
    if (!loading && reels.length > 0) {
      const current = reels[currentIndex];
      if (!current) return;

      const video = document.getElementById(`vid-${current.id}`);
      if (video) {
        // Pause all other videos
        reels.forEach(r => {
          const v = document.getElementById(`vid-${r.id}`);
          if (v && v !== video) v.pause();
        });

        video.play().catch((err) => console.log("Play error:", err));
        setPlayingId(current.id);

        // Unmute after short delay
        setTimeout(() => {
          setMuted(prev => ({ ...prev, [current.id]: false }));
        }, 400);
      }
    }
  }, [currentIndex, reels, loading]);

  // Simplified scroll handler - only updates current index
  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    
    if (scrollTimeout.current) {
      clearTimeout(scrollTimeout.current);
    }
    
    scrollTimeout.current = setTimeout(() => {
      const scrollPosition = containerRef.current.scrollTop;
      const viewportHeight = window.innerHeight;
      const targetIndex = Math.round(scrollPosition / viewportHeight);
      
      if (targetIndex !== currentIndex && targetIndex >= 0 && targetIndex < reels.length) {
        setCurrentIndex(targetIndex);
      }
    }, 100);
  }, [currentIndex, reels.length]);

  const handleLikeClick = async (reel) => {
    if (!user) {
      setShowLogin(true);
      return;
    }
  
    try {
      const reelRef = updateDocRef(db, "reels", reel.id);
      const alreadyLiked = reel.likedBy?.includes(user.uid);
  
      if (alreadyLiked) {
        await updateDoc(reelRef, {
          likes: increment(-1),
          likedBy: arrayRemove(user.uid),
        });
  
        setReels((prev) =>
          prev.map((r) =>
            r.id === reel.id
              ? {
                  ...r,
                  likes: Math.max((r.likes || 0) - 1, 0),
                  likedBy: r.likedBy.filter(id => id !== user.uid),
                }
              : r
          )
        );
      } else {
        await updateDoc(reelRef, {
          likes: increment(1),
          likedBy: arrayUnion(user.uid),
        });
  
        setReels((prev) =>
          prev.map((r) =>
            r.id === reel.id
              ? {
                  ...r,
                  likes: (r.likes || 0) + 1,
                  likedBy: [...(r.likedBy || []), user.uid],
                }
              : r
          )
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center z-50">
        <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
        <BottomNav />
      </div>
    );
  }

  if (reels.length === 0) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center z-50">
        <div className="text-center">
          <p className="text-white mb-4">No reels found</p>
          <button 
            onClick={() => navigate(-1)} 
            className="px-4 py-2 bg-white text-black rounded-full"
          >
            Go Back
          </button>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black z-50">
      <button
        onClick={() => navigate(-1)}
        className="fixed top-4 left-4 z-50 w-10 h-10 rounded-full bg-black/50 backdrop-blur flex items-center justify-center hover:bg-black/70 transition-all"
      >
        <ArrowLeft size={22} className="text-white" />
      </button>

      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="h-screen w-full overflow-y-scroll snap-y snap-mandatory"
        style={{
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none'
        }}
      >
        {reels.map((reel, idx) => (
          <div
            key={reel.id}
            className="w-full h-screen snap-start snap-always bg-black"
          >
            <div className="h-full w-full md:w-auto md:max-w-[330px] mx-auto relative">
              <Card
                reel={reel}
                muted={muted}
                setMuted={setMuted}
                playingId={playingId}
                setPlayingId={setPlayingId}
                handleLikeClick={handleLikeClick}
                user={user}
                className="w-full h-full"
              />
            </div>
          </div>
        ))}
      </div>

      <BottomNav />

      {showLogin && (
        <LoginPage
          onLogin={async () => {
            setShowLogin(false);
          }}
          onClose={() => setShowLogin(false)}
          sunsetRed={sunsetRed || "#FF4500"}
        />
      )}
    </div>
  );
};

export default ReelsPage;