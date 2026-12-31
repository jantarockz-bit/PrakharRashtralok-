// We use the global window.rtdb initialized via CDN in index.html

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
  if (!postId || !elementId) return;
  if (!window.rtdb) {
    const el = document.getElementById(elementId);
    if (el) {
      el.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="inline-block"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg> <span>Views: 0</span>';
    }
    return;
  }
  const viewRef = window.rtdb.ref('articleViews/' + postId + '/realViews');
  
  // Realtime Database listener
  const listener = viewRef.on('value', (snapshot) => {
    const el = document.getElementById(elementId);
    if (!el) {
       return;
    }
    const realViews = snapshot.val() || 0;
    el.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="inline-block"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg> <span>Views: ' + realViews.toLocaleString('en-IN') + '</span>';
  }, (error) => {
    console.warn("Could not sync live view count:", error.message);
  });
  
  return () => {
    viewRef.off('value', listener);
  };
}
