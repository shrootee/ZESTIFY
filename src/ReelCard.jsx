import React, { useEffect, useRef, useState } from "react";
import CommentSection from './CommentSection';
import {
  Play,
  Volume2,
  VolumeX,
  MessageCircle,
  Share2,
  ShoppingBag,
} from "lucide-react";
import { IoMdHeart } from "react-icons/io";
import { useNavigate } from "react-router-dom";

const goldenYellow = "#FFC300";
const sunsetRed = "#FF4500";

function Card({ 
  reel, 
  muted, 
  setMuted, 
  playingId, 
  setPlayingId, 
  handleLikeClick, 
  user,
  className = "",
  hideUserInfo,
  isHomepage = false
}) {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [isCommentOpen, setIsCommentOpen] = useState(false);
  const [commentsCount, setCommentsCount] = useState(reel?.commentsCount || 0); 
  
  useEffect(() => {
    if (reel?.commentsCount !== undefined) {
      setCommentsCount(reel.commentsCount);
    }
  }, [reel?.commentsCount]);

  useEffect(() => {
    if (playingId === reel?.id && videoRef.current) {
      videoRef.current.play().catch(err => console.log("Auto-play failed:", err));
    } else if (playingId !== reel?.id && videoRef.current) {
      videoRef.current.pause();
    }
  }, [playingId, reel?.id]);

  if (!reel) return null;

  const handleVideoClick = (e) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (playingId === reel.id) {
      video.pause();
      setPlayingId(null);
    } else {
      if (playingId) {
        const prevVideo = document.getElementById(`vid-${playingId}`);
        if (prevVideo) prevVideo.pause();
      }
      video.play();
      setPlayingId(reel.id);
    }
  };

  return (
    <>
      <div 
        className={`relative w-full h-full ${className} ${isHomepage ? 'rounded-lg overflow-hidden' : ''}`}
      >
        <div className="relative w-full h-full bg-black overflow-hidden">
          
          {/* Video Container */}
          <div className="relative w-full h-full bg-black">
            <video
              ref={videoRef}
              id={`vid-${reel.id}`}
              src={reel.videoUrl}
              className="w-full h-full object-cover"
              muted={muted[reel.id] !== false}
              loop
              playsInline
              onClick={(e) => e.stopPropagation()}
            />

            {/* Play/Pause Overlay */}
            <button
              onClick={handleVideoClick}
              className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/40 transition group"
            >
              {playingId !== reel?.id && (
                <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur flex items-center justify-center group-hover:scale-110 transition">
                  <Play size={20} className="text-white ml-1" />
                </div>
              )}
            </button>

            {/* MUTE BUTTON - TOP RIGHT */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setMuted((prev) => ({
                  ...prev,
                  [reel.id]: !prev[reel.id],
                }));
              }}
              className={`absolute top-4 right-4 w-7 h-7 md:w-8 md:h-8 rounded-full bg-black/50 backdrop-blur flex items-center justify-center z-20 hover:bg-black/70 transition${isHomepage ? 'scale-75' : ''}`}
            >
              {muted[reel.id] === false ? (
                <Volume2 size={14} className={`text-white md:w-4 md:h-4 ${isHomepage ? 'scale-75' : ''}`} />
              ) : (
                <VolumeX size={14} className={`text-white md:w-4 md:h-4 ${isHomepage ? 'scale-75' : ''}`} />
              )}
            </button>

            {/* RIGHT SIDE ACTION BUTTONS - CHOTE KIYE */}
            <div className={`absolute flex flex-col z-20 ${
          isHomepage
            ? "right-1 bottom-1 md:right-5 md:bottom-24 scale-70 gap-1"
            : "right-4 bottom-32 md:right-5 md:bottom-28 gap-2"
        }`}>
              {/* Like Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleLikeClick(reel);
                }}
                className="flex flex-col items-center gap-0.5 group"
              >
                <div
                  className={`w-8 h-8 md:w-9 md:h-9 ${
                    isHomepage ? "scale-75" : ""
                  } rounded-full bg-black/50 backdrop-blur flex items-center justify-center hover:bg-red-500/50 transition`}
                >
                  <IoMdHeart 
                    size={16} 
                    className={`md:w-4 md:h-4 transition ${
                      reel.likedBy?.includes(user?.uid)
                        ? "text-red-500 scale-110"
                        : "text-white"
                    }`} 
                  />
                </div>
                <span className={`text-white font-semibold text-[9px] md:text-[10px]`}>
                  {reel.likes || 0}
                </span>
              </button>

              {/* Comment Button */}
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setIsCommentOpen(true);
                }}
                className="flex flex-col items-center gap-0.5 group"
              >
                <div
                  className={`w-8 h-8 md:w-9 md:h-9 ${
                    isHomepage ? "scale-75" : ""
                  } rounded-full bg-black/50 backdrop-blur flex items-center justify-center hover:bg-red-500/50 transition`}
                >
                  <MessageCircle size={14} className="text-white md:w-4 md:h-4" />
                </div>
                <span className={`text-white font-semibold text-[9px] md:text-[10px]`}>
                  {commentsCount}
                </span>
              </button>

              {/* Share Button */}
              <button 
                onClick={(e) => e.stopPropagation()}
                className="flex flex-col items-center gap-0.5 group"
              >
                <div
                  className={`w-8 h-8 md:w-9 md:h-9 ${
                    isHomepage ? "scale-75" : ""
                  } rounded-full bg-black/50 backdrop-blur flex items-center justify-center hover:bg-red-500/50 transition`}
                >
                  <Share2 size={14} className="text-white md:w-4 md:h-4" />
                </div>
                <span className={`text-white font-semibold text-[9px] md:text-[10px]`}>Share</span>
              </button>
            </div>

            {/* BOTTOM OVERLAY - KAM SHADOW AUR NICHE */}
            <div
              className={`absolute bottom-0 left-0 right-0 px-4 pt-8 pb-3 z-20 ${
                isHomepage
                  ? "bg-transparent"
                  : "bg-gradient-to-t from-black/70 via-black/40 to-transparent"
              }`}
            >
              {/* Food Name */}
              <h4 className={`font-semibold text-white ${
                isHomepage ? 'text-sm' : 'text-base md:text-lg'
              } mb-0.5 ${isHomepage ? 'pr-10' : 'pr-14 md:pr-16'} ${
                isHomepage ? 'truncate' : ''
              }`}>
                {reel.foodName}
              </h4>

              {/* Caption */}
              {isHomepage ? (
                <p 
                  className="text-white/80 text-xs md:text-sm mb-1 max-w-[65%] md:max-w-[60%]"
                  style={{ 
                    height: '18px',
                    lineHeight: '18px',
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis',
                    display: 'block'
                  }}
                >
                  {reel.caption || "No caption"}
                </p>
              ) : (
                <p className="text-white/80 text-xs md:text-sm mb-1 line-clamp-2 max-w-[65%] md:max-w-[60%]">
                  {reel.caption || "No caption"}
                </p>
              )}

              {/* User Info + Order Button Row */}
              <div className="flex items-center justify-between gap-2 mt-1">
                {/* User Info - LEFT SIDE */}
                {!hideUserInfo && (
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div
                      className={`rounded-full bg-gradient-to-br from-orange-500 to-red-500 p-0.5 ${
                        isHomepage
                          ? "w-7 h-7 md:w-7 md:h-7"
                          : "w-8 h-8 md:w-8 md:h-8"
                      }`}
                    >
                      <div className="w-full h-full rounded-full bg-black/80 overflow-hidden">
                        {reel.userPhoto ? (
                          <img src={reel.userPhoto} className="w-full h-full object-cover" alt="user" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className={`font-bold text-white text-xs`}>
                              {reel.userName?.charAt(0) || "?"}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className={`text-white font-semibold truncate text-xs ${
                        isHomepage ? "max-w-[100px]" : "max-w-[120px]"
                      }`}>
                        {reel.restaurantName ? reel.restaurantName.substring(0, 15) : "Food Lover"}
                      </p>
                      <p className={`text-white/60 truncate text-[10px] ${
                        isHomepage ? "max-w-[100px]" : "max-w-[120px]"
                      }`}>
                        {reel.userName || "Foodie"}
                      </p>
                    </div>
                  </div>
                )}

                {/* ORDER NOW BUTTON - CHOTA KIYA */}
                <div className="flex-shrink-0">
                  {reel.orderLink ? (
                    <a
                      href={reel.orderLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className={`flex items-center gap-1 rounded-full text-white font-bold transition hover:scale-105 active:scale-95 shadow-md whitespace-nowrap ${
                        isHomepage
                          ? "px-4 py-2 text-sm"
                          : "px-3.5 py-1.5 text-[13px]"
                      }`}
                      style={{
                        background: goldenYellow,
                      }}
                    >
                      <ShoppingBag size={isHomepage ? 16 : 15} />
                      ORDER
                    </a>
                  ) : (
                    <button
                      disabled
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-gray-500/50 text-white/50 text-[10px] font-bold cursor-not-allowed whitespace-nowrap"
                    >
                      <ShoppingBag size={isHomepage ? 16 : 15} />
                      NA
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CommentSection 
        reelId={reel.id}
        currentUser={user}
        isOpen={isCommentOpen}
        onClose={() => setIsCommentOpen(false)}
      />
    </>
  );
}

export default Card;