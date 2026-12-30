const fs = require('fs');

let content = fs.readFileSync('src/components/articleView.js', 'utf8');

const targetLogic = `    if (relatedPosts.length > 0) {`;
const replaceLogic = `    // Fetch views from Firebase for related posts
    if (window.rtdb && relatedPosts.length > 0) {
      try {
        const promises = relatedPosts.map(post => 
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
        console.warn('Error fetching views for related posts', e);
      }
    }

    if (relatedPosts.length > 0) {`;

if (content.includes(targetLogic) && !content.includes('Error fetching views for related posts')) {
  content = content.replace(targetLogic, replaceLogic);
}

const targetCardHtml = `            <div class="flex justify-end items-center text-[11px] text-gray-500 font-medium mt-1">
              <button aria-label="Share article"`;
const replaceCardHtml = `            <div class="flex justify-between items-center text-[11px] font-medium mt-1">
              <div class="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-gray-50 border border-gray-100 shadow-sm relative z-10">
                 <span style="color:red; font-size:1.1em; line-height:1;">👁</span> <span style="color:black; font-weight:bold;">\${item.realViews || 0}</span>
              </div>
              <button aria-label="Share article"`;

if (content.includes(targetCardHtml)) {
  content = content.replace(targetCardHtml, replaceCardHtml);
}

fs.writeFileSync('src/components/articleView.js', content);
console.log('patched articleView views');
