import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowLeft, MapPin, Clock } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { db, auth } from './firebase';
import { collection, query, orderBy, getDocs, doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import Card from './ReelCard';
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
  const [userLocation, setUserLocation] = useState(null);
  const [locationPermission, setLocationPermission] = useState(null); // 'granted', 'denied', 'prompt'
  const [sortMode, setSortMode] = useState('latest'); // 'latest' or 'nearby'
  const [locationAsked, setLocationAsked] = useState(false);
  
  const containerRef = useRef(null);
  const scrollTimeout = useRef(null);

  // Listen to auth state changes
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      
      // Ask for location after login (only once)
      if (currentUser && !locationAsked) {
        askForLocation();
        setLocationAsked(true);
      }
    });
    return () => unsub();
  }, [locationAsked]);

  // Function to ask for location permission
  const askForLocation = () => {
    if (!navigator.geolocation) {
      console.log("Geolocation not supported");
      setLocationPermission('denied');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        // Location allowed
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setLocationPermission('granted');
        setSortMode('nearby'); // Auto switch to nearby mode
      },
      (error) => {
        // Location denied or error
        console.log("Location error:", error);
        setLocationPermission('denied');
        setSortMode('latest'); // Fallback to latest
      }
    );
  };

  // Calculate distance between two coordinates (Haversine formula)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Sort reels based on current mode
  const sortReels = (reelsArray, mode, userLoc = null) => {
    if (mode === 'nearby' && userLoc) {
      // Sort by distance (closest first)
      return [...reelsArray].sort((a, b) => {
        const distA = a.latitude && a.longitude ? 
          calculateDistance(userLoc.lat, userLoc.lng, a.latitude, a.longitude) : 9999;
        const distB = b.latitude && b.longitude ? 
          calculateDistance(userLoc.lat, userLoc.lng, b.latitude, b.longitude) : 9999;
        return distA - distB;
      });
    } else {
      // Sort by latest first (createdAt)
      return [...reelsArray].sort((a, b) => {
        return b.createdAt?.toDate?.() - a.createdAt?.toDate?.() || 0;
      });
    }
  };

  // Fetch reels with sorting
  useEffect(() => {
    const fetchReels = async () => {
      try {
        setLoading(true);
        
        // Fetch all reels
        const q = query(collection(db, 'reels'), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        let allReels = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        // Apply sorting based on location permission
        let sortedReels = [];
        if (sortMode === 'nearby' && userLocation) {
          sortedReels = sortReels(allReels, 'nearby', userLocation);
        } else {
          sortedReels = sortReels(allReels, 'latest');
        }
        
        // If coming from homepage with a specific reelId, bring that reel to top
        if (reelId && sortedReels.length > 0) {
          const clickedReelExists = sortedReels.find(r => r.id === reelId);
          if (clickedReelExists) {
            const clickedReel = sortedReels.find(r => r.id === reelId);
            const otherReels = sortedReels.filter(r => r.id !== reelId);
            sortedReels = [clickedReel, ...otherReels];
          }
        }
        
        setReels(sortedReels);
        setCurrentIndex(0);
        
      } catch (err) {
        console.error("Error fetching reels:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReels();
  }, [reelId, sortMode, userLocation]);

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
        reels.forEach(r => {
          const v = document.getElementById(`vid-${r.id}`);
          if (v && v !== video) v.pause();
        });

        video.play().catch((err) => console.log("Play error:", err));
        setPlayingId(current.id);

        setTimeout(() => {
          setMuted(prev => ({ ...prev, [current.id]: false }));
        }, 400);
      }
    }
  }, [currentIndex, reels, loading]);

  // Scroll handler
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

  // Toggle sort mode
  const toggleSortMode = () => {
    if (sortMode === 'latest') {
      if (locationPermission === 'granted') {
        setSortMode('nearby');
      } else if (locationPermission === 'denied') {
        alert("Please enable location in browser settings to see nearby reels");
        // Ask again
        askForLocation();
      } else {
        askForLocation();
      }
    } else {
      setSortMode('latest');
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center z-50">
        <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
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
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black z-50">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="fixed top-4 left-4 z-50 w-10 h-10 rounded-full bg-black/50 backdrop-blur flex items-center justify-center hover:bg-black/70 transition-all"
      >
        <ArrowLeft size={22} className="text-white" />
      </button>

      {/* Sorting Toggle Button - Top Right */}
      <button
        onClick={toggleSortMode}
        className="fixed top-4 right-4 z-50 px-3 py-2 rounded-full bg-black/50 backdrop-blur flex items-center gap-2 hover:bg-black/70 transition-all"
      >
        {sortMode === 'nearby' ? (
          <>
            <MapPin size={16} className="text-orange-400" />
            <span className="text-white text-xs font-medium">Nearby</span>
          </>
        ) : (
          <>
            <Clock size={16} className="text-orange-400" />
            <span className="text-white text-xs font-medium">Latest</span>
          </>
        )}
      </button>

      {/* Reels Container */}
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
              {/* Distance badge for nearby mode */}
              {sortMode === 'nearby' && userLocation && reel.latitude && reel.longitude && (
                <div className="absolute top-20 right-4 z-30 bg-black/50 backdrop-blur rounded-full px-2 py-1">
                  <span className="text-orange-400 text-[10px] font-medium">
                    {calculateDistance(userLocation.lat, userLocation.lng, reel.latitude, reel.longitude).toFixed(1)} km
                  </span>
                </div>
              )}
              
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