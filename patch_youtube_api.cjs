const fs = require('fs');
let content = fs.readFileSync('src/components/VideoSectionReact.jsx', 'utf8');

const oldFetchLogic = `  useEffect(() => {
    async function fetchVideos() {
      try {
        const response = await fetch('https://api.rss2json.com/v1/api.json?rss_url=https://www.youtube.com/feeds/videos.xml?channel_id=UC5yJWtUnCwL0enMm2KxCnNw');
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        setVideos(data.items || []);
      } catch (error) {
        console.log('Error fetching videos:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchVideos();
  }, []);`;

const newFetchLogic = `  useEffect(() => {
    async function fetchVideos() {
      try {
        const API_KEY = 'AIzaSyA6Q7CwHRYglMhjNZH9q9oeWDwomJjmhco';
        const PLAYLIST_ID = 'UU5yJWtUnCwL0enMm2KxCnNw'; // Uploads playlist for channel UC5yJWtUnCwL0enMm2KxCnNw
        const response = await fetch(\`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=\${PLAYLIST_ID}&maxResults=20&key=\${API_KEY}\`);
        
        if (!response.ok) throw new Error('Network response was not ok');
        
        const data = await response.json();
        
        // Map to standard format
        const formattedVideos = (data.items || []).map(item => ({
          title: item.snippet.title,
          guid: item.snippet.resourceId.videoId,
          link: \`https://www.youtube.com/watch?v=\${item.snippet.resourceId.videoId}\`,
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
  }, []);`;

content = content.replace(oldFetchLogic, newFetchLogic);

const oldMapLogic = `        {videos.map((video) => {
          // Extract video ID from URL or guid
          let videoId = '';
          try { 
             if (video.link) {
               const urlObj = new URL(video.link);
               videoId = urlObj.searchParams.get('v');
             }
             if (!videoId && video.guid) {
               const parts = video.guid.split(':');
               if (parts.length > 2) videoId = parts[2];
             }
          } catch(e) {
             console.error('Error parsing video ID');
          }
          if (!videoId) return null;`;

const newMapLogic = `        {videos.map((video) => {
          // Extract video ID from URL or guid
          let videoId = video.guid; // Now directly the video ID from API
          if (!videoId) return null;`;

content = content.replace(oldMapLogic, newMapLogic);

const oldImgLogic = `  // Smarter fallback strategy using Images.weserv.nl proxy to bypass YouTube hotlinking blocks
  let rawThumbUrl = providedThumbnail || \`https://i.ytimg.com/vi/\${videoId}/hqdefault.jpg\`;
  if (imgErrorLevel === 1) rawThumbUrl = \`https://i.ytimg.com/vi/\${videoId}/maxresdefault.jpg\`;
  if (imgErrorLevel === 2) rawThumbUrl = \`https://i.ytimg.com/vi/\${videoId}/0.jpg\`; // the absolute fallback
  
  // Wrap with proxy to ensure loading
  const thumbUrl = \`https://wsrv.nl/?url=\${encodeURIComponent(rawThumbUrl)}&w=600&output=webp\`;`;

const newImgLogic = `  // Direct Official YouTube URL fallback logic
  let thumbUrl = providedThumbnail || \`https://i.ytimg.com/vi/\${videoId}/hqdefault.jpg\`;
  if (imgErrorLevel === 1) thumbUrl = \`https://i.ytimg.com/vi/\${videoId}/maxresdefault.jpg\`;
  if (imgErrorLevel === 2) thumbUrl = \`https://i.ytimg.com/vi/\${videoId}/0.jpg\`; // the absolute fallback`;

content = content.replace(oldImgLogic, newImgLogic);

fs.writeFileSync('src/components/VideoSectionReact.jsx', content);
console.log('patched to official youtube API');
