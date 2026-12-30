const fs = require('fs');

let content = fs.readFileSync('src/components/VideoSectionReact.jsx', 'utf8');

const newComponent = `const LiteYouTubeEmbed = ({ videoId, title, isActive, onPlay, onPause }) => {
  const containerRef = React.useRef(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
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
            src={\`https://www.youtube.com/embed/\${videoId}?autoplay=1\`}
            title={title} 
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen>
        </iframe>
      </div>
    );
  }

  // Use YouTube's standard image domain, hqdefault as fallback if maxres fails
  const thumbUrl = imgError ? \`https://i.ytimg.com/vi/\${videoId}/hqdefault.jpg\` : \`https://i.ytimg.com/vi/\${videoId}/maxresdefault.jpg\`;

  return (
    <div 
      className="relative w-full h-[240px] bg-gray-900 cursor-pointer flex items-center justify-center group"
      onClick={onPlay}
    >
      <img 
        src={thumbUrl} 
        onError={(e) => { 
          if (!imgError) {
             setImgError(true);
          } else {
             // If both fail, use a blank data URI to avoid broken image icon
             e.target.style.display = 'none';
          }
        }}
        alt={title} 
        className="absolute inset-0 w-full h-full object-cover group-hover:opacity-90 transition-opacity"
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
};`;

content = content.replace(/const LiteYouTubeEmbed[\s\S]*?(?=export default function VideoSection\(\) \{)/, newComponent + '\n\n');
fs.writeFileSync('src/components/VideoSectionReact.jsx', content);
console.log('patched');
