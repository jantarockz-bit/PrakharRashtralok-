import React, { useState, useEffect } from 'react';

const LiteYouTubeEmbed = ({ videoId, title, isActive, onPlay, onPause, providedThumbnail }) => {
  const containerRef = React.useRef(null);
  const [imgErrorLevel, setImgErrorLevel] = useState(0);

  useEffect(() => {
    setImgErrorLevel(0);
  }, [videoId]);

  useEffect(() => {
    if (!isActive) return;
    
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) {
        onPause();
      }
    }, { threshold: 0.1 });
    
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    
    return () => observer.disconnect();
  }, [isActive, onPause]);

  if (isActive) {
    return (
      <div ref={containerRef} className="w-full h-[240px]">
        <iframe
            width="100%"
            height="100%"
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
            title={title} 
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen>
        </iframe>
      </div>
    );
  }

   // Direct Official YouTube URL fallback logic
  let thumbUrl = providedThumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  if (imgErrorLevel === 1) thumbUrl = `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
  if (imgErrorLevel === 2) thumbUrl = `https://i.ytimg.com/vi/${videoId}/0.jpg`; // the absolute fallback

  return (
    <div 
      className="relative w-full h-[240px] bg-gray-900 cursor-pointer flex items-center justify-center group"
      onClick={onPlay}
    >
      <img 
        src={thumbUrl} 
        onLoad={(e) => e.currentTarget.classList.add('loaded')}
        onError={(e) => { 
          if (imgErrorLevel < 2) { 
            setImgErrorLevel(prev => prev + 1);
          } else { 
             e.target.style.display = 'none';
          }
        }}
        alt={title} 
        className="loaded absolute inset-0 w-full h-full object-cover group-hover:opacity-90 transition-opacity"
        loading="lazy"
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
         <div className="w-16 h-12 bg-red-600 rounded-xl flex items-center justify-center shadow-lg group-hover:bg-red-700 transition-colors">
            <svg className="w-8 h-8 text-white fill-current" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z"/>
            </svg>
         </div>
      </div>
    </div>
  );
};

export default function VideoSection() {
  const [videos, setVideos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeVideoId, setActiveVideoId] = useState(null);

  useEffect(() => {
    async function fetchVideos() {
      try {
        const API_KEY = 'AIzaSyA6Q7CwHRYglMhjNZH9q9oeWDwomJjmhco';
        const PLAYLIST_ID = 'UUv2QDxZySS9reFy2ys2dBrw'; // Uploads playlist for @primebharattimes (UCv2QDxZySS9reFy2ys2dBrw)
        const response = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${PLAYLIST_ID}&maxResults=20&key=${API_KEY}`);
        
        if (!response.ok) throw new Error('Network response was not ok');
        
        const data = await response.json();
        
        // Map to standard format
        const formattedVideos = (data.items || []).map(item => ({
          title: item.snippet.title,
          guid: item.snippet.resourceId.videoId,
          link: `https://www.youtube.com/watch?v=${item.snippet.resourceId.videoId}`,
          thumbnail: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url
        }));
        
        setVideos(formattedVideos);
      } catch (error) {
        console.log('Error fetching videos:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchVideos();
  }, []);

  if (isLoading) {
    return (
      <div className="bg-gray-100 min-h-screen">
        <div className="px-4 py-3 bg-white border-b border-gray-200 sticky top-0 z-10 flex items-center justify-between">
          <h2 className="text-[#1A1A1A] font-bold text-lg">प्रखर राष्ट्रलोक - ग्राउंड रिपोर्ट और वीडियो</h2>
          <a href="https://youtube.com/@primebharattimes?si=bgsmGmObNSzWQ2T6" target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-red-600 hover:underline flex items-center gap-1 shrink-0">
            <i className="fa-brands fa-youtube text-sm"></i> YouTube
          </a>
        </div>
        <div className="p-12 flex justify-center items-center">
        </div>
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="bg-gray-100 min-h-screen">
        <div className="px-4 py-3 bg-white border-b border-gray-200 sticky top-0 z-10 flex items-center justify-between">
          <h2 className="text-[#1A1A1A] font-bold text-lg">प्रखर राष्ट्रलोक - ग्राउंड रिपोर्ट और वीडियो</h2>
          <a href="https://youtube.com/@primebharattimes?si=bgsmGmObNSzWQ2T6" target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-red-600 hover:underline flex items-center gap-1 shrink-0">
            <i className="fa-brands fa-youtube text-sm"></i> YouTube
          </a>
        </div>
        <div className="p-8 text-center text-gray-500 font-medium">कोई वीडियो नहीं मिला।</div>
      </div>
    );
  }

  return (
    <div className="bg-gray-100 min-h-screen pb-20">
      <div className="px-4 py-3 bg-white border-b border-gray-200 sticky top-0 z-10 flex items-center justify-between shadow-sm">
        <h2 className="text-[#1A1A1A] font-bold text-lg">प्रखर राष्ट्रलोक - ग्राउंड रिपोर्ट और वीडियो</h2>
        <a href="https://youtube.com/@primebharattimes?si=bgsmGmObNSzWQ2T6" target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-red-600 hover:underline flex items-center gap-1 shrink-0">
          <i className="fa-brands fa-youtube text-sm"></i> YouTube
        </a>
      </div>
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {videos.map((video) => {
          // Extract video ID from URL or guid
          let videoId = video.guid; // Since we are using YouTube API, guid is the exact videoId
          if (!videoId) return null;

          return (
            <article key={video.guid} className="bg-white rounded-xl overflow-hidden border border-gray-200 shadow-md">
              <LiteYouTubeEmbed 
                 videoId={videoId} 
                 title={video.title} 
                 isActive={activeVideoId === videoId}
                 onPlay={() => setActiveVideoId(videoId)}
                 onPause={() => setActiveVideoId(null)}
                 providedThumbnail={video.thumbnail}
              />
              <div className="p-4">
                <h3 className="text-[#1A1A1A] font-bold text-base leading-snug">
                  {video.title}
                </h3>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
