const fs = require('fs');

let content = fs.readFileSync('src/components/VideoSectionReact.jsx', 'utf8');

// Replace the thumbnail logic in LiteYouTubeEmbed
const oldLogic = `const LiteYouTubeEmbed = ({ videoId, title, isActive, onPlay, onPause }) => {
  const containerRef = React.useRef(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [videoId]);`;

const newLogic = `const LiteYouTubeEmbed = ({ videoId, title, isActive, onPlay, onPause, providedThumbnail }) => {
  const containerRef = React.useRef(null);
  const [imgErrorLevel, setImgErrorLevel] = useState(0);

  useEffect(() => {
    setImgErrorLevel(0);
  }, [videoId]);`;

content = content.replace(oldLogic, newLogic);

const oldImageRender = `  // Use YouTube's standard image domain, hqdefault as fallback if maxres fails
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
        }}`;

const newImageRender = `  // Smarter fallback strategy: try provided/hqdefault -> maxresdefault -> default (0.jpg)
  let thumbUrl = providedThumbnail || \`https://i.ytimg.com/vi/\${videoId}/hqdefault.jpg\`;
  if (imgErrorLevel === 1) thumbUrl = \`https://i.ytimg.com/vi/\${videoId}/maxresdefault.jpg\`;
  if (imgErrorLevel === 2) thumbUrl = \`https://i.ytimg.com/vi/\${videoId}/0.jpg\`; // the absolute fallback

  return (
    <div 
      className="relative w-full h-[240px] bg-gray-900 cursor-pointer flex items-center justify-center group"
      onClick={onPlay}
    >
      <img 
        src={thumbUrl} 
        onError={(e) => { 
          if (imgErrorLevel < 2) { 
            setImgErrorLevel(prev => prev + 1);
          } else { 
             e.target.style.display = 'none';
          }
        }}`;

content = content.replace(oldImageRender, newImageRender);

fs.writeFileSync('src/components/VideoSectionReact.jsx', content);
console.log('patched video thumbnails');
