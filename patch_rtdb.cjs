const fs = require('fs');

let fbContent = fs.readFileSync('src/firebase.js', 'utf8');
if (!fbContent.includes('databaseURL')) {
  fbContent = fbContent.replace('projectId: "jantarockz-bb45f",', 'databaseURL: "https://jantarockz-bb45f-default-rtdb.firebaseio.com",\n  projectId: "jantarockz-bb45f",');
  fbContent = fbContent.replace('import { getFirestore } from "firebase/firestore";', 'import { getFirestore } from "firebase/firestore";\nimport { getDatabase } from "firebase/database";');
  fbContent += '\nexport const rtdb = getDatabase(app);\n';
  fs.writeFileSync('src/firebase.js', fbContent);
}

let vtContent = `import { ref, runTransaction, onValue } from "firebase/database";
import { rtdb } from "../firebase.js";

// Instant, unrestricted view increment
export async function incrementArticleView(postId) {
  if (!postId) return;
  // Use Realtime Database for fast counters
  const viewRef = ref(rtdb, 'articleViews/' + postId + '/realViews');
  
  try {
    await runTransaction(viewRef, (currentViews) => {
      return (currentViews || 0) + 1;
    });
  } catch (error) {
    console.warn("Could not increment view in RTDB:", error.message);
  }
}

// Our existing "useLiveViewCount logic" equivalent, tailored for Vanilla JS
export function useLiveViewCount(postId, elementId) {
  if (!postId || !elementId) return;
  const viewRef = ref(rtdb, 'articleViews/' + postId + '/realViews');
  
  // Realtime Database listener
  const unsubscribe = onValue(viewRef, (snapshot) => {
    const el = document.getElementById(elementId);
    if (!el) {
       // Stop listening if element is gone
       // Actually, we'll just keep listening or we can return the unsubscribe function
       return;
    }
    
    const realViews = snapshot.val() || 0;
    el.innerHTML = '👁 Views: ' + realViews.toLocaleString('en-IN');
  }, (error) => {
    console.warn("Could not sync live view count:", error.message);
  });
  
  return unsubscribe;
}
`;

fs.writeFileSync('src/utils/viewTracker.js', vtContent);
console.log('patched rtdb');
