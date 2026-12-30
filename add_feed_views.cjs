const fs = require('fs');

let content = fs.readFileSync('src/components/newsFeed.js', 'utf8');

// 1. Add fetch logic in fetchNews
const beforeLoadMore = "    if (loadMore) {";
const fetchLogic = `    // Fetch views from Firebase
    if (window.rtdb && newPosts.length > 0) {
      try {
        const promises = newPosts.map(post => 
          new Promise((resolve) => {
            window.rtdb.ref('articleViews/' + post.id + '/realViews').once('value')
              .then(snapshot => {
                post.realViews = snapshot.val() || 0;
                resolve();
              })
              .catch(() => {
                post.realViews = 0;
                resolve();
              });
          })
        );
        await Promise.all(promises);
      } catch (e) {
        console.warn('Error fetching views for feed', e);
      }
    }

    if (loadMore) {`;

if (content.includes(beforeLoadMore) && !content.includes('Error fetching views for feed')) {
  content = content.replace(beforeLoadMore, fetchLogic);
}

// 2. Update renderFullPhotoCard
const fullPhotoTarget = `<div class="flex justify-end items-center text-xs text-gray-500 mt-2">
          <button aria-label="Share article"`;
const fullPhotoReplacement = `<div class="flex justify-between items-center text-xs mt-2">
          <div class="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-gray-50 border border-gray-100 shadow-sm relative z-10">
             <span style="color:red; font-size:1.1em; line-height:1;">👁</span> <span style="color:black; font-weight:bold;">\${item.realViews || 0}</span>
          </div>
          <button aria-label="Share article"`;

if (content.includes(fullPhotoTarget)) {
  content = content.replace(fullPhotoTarget, fullPhotoReplacement);
}

// 3. Update renderSmallThumbnailCard
const smallThumbTarget = `<div class="flex justify-end items-center text-xs text-gray-500 mt-1">
          <button aria-label="Share article"`;
const smallThumbReplacement = `<div class="flex justify-between items-center text-xs mt-1">
          <div class="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-gray-50 border border-gray-100 shadow-sm relative z-10">
             <span style="color:red; font-size:1.1em; line-height:1;">👁</span> <span style="color:black; font-weight:bold;">\${item.realViews || 0}</span>
          </div>
          <button aria-label="Share article"`;

if (content.includes(smallThumbTarget)) {
  content = content.replace(smallThumbTarget, smallThumbReplacement);
}

fs.writeFileSync('src/components/newsFeed.js', content);
console.log('patched newsFeed views');
