const fs = require('fs');

const vtContent = `// We use the global window.rtdb initialized via CDN in index.html

// Instant, unrestricted view increment
export function incrementArticleView(postId) {
  if (!postId || !window.rtdb) return;
  
  try {
    const viewRef = window.rtdb.ref('articleViews/' + postId + '/realViews');
    
    viewRef.transaction((currentViews) => {
      return (currentViews || 0) + 1;
    });
  } catch (error) {
    console.warn("Could not increment view in RTDB:", error.message);
  }
}

// Our existing "useLiveViewCount logic" equivalent, tailored for Vanilla JS
export function useLiveViewCount(postId, elementId) {
  if (!postId || !elementId || !window.rtdb) return;
  const viewRef = window.rtdb.ref('articleViews/' + postId + '/realViews');
  
  // Realtime Database listener
  const listener = viewRef.on('value', (snapshot) => {
    const el = document.getElementById(elementId);
    if (!el) {
       return;
    }
    const realViews = snapshot.val() || 0;
    el.innerHTML = '👁 Views: ' + realViews.toLocaleString('en-IN');
  }, (error) => {
    console.warn("Could not sync live view count:", error.message);
  });
  
  return () => {
    viewRef.off('value', listener);
  };
}
`;

fs.writeFileSync('src/utils/viewTracker.js', vtContent);
console.log('patched viewTracker');
