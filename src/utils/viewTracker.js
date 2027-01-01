import { rtdb, db } from '../firebase.js';
import { ref, get, onValue, runTransaction } from 'firebase/database';
import { doc, getDoc, setDoc, onSnapshot, increment } from 'firebase/firestore';

function renderViewCountMarkup(realViews) {
  const safeCount = Number(realViews) || 0;
  return '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="inline-block"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg> <span>Views: ' + safeCount.toLocaleString('en-IN') + '</span>';
}

export async function fetchArticleViewCount(postId) {
  if (!postId) return 0;
  const key = String(postId);

  try {
    if (rtdb) {
      const snap = await get(ref(rtdb, `articleViews/${key}/realViews`));
      return Number(snap.val()) || 0;
    }
    if (db) {
      const snap = await getDoc(doc(db, 'articleViews', key));
      return snap.exists() ? Number(snap.data()?.realViews) || 0 : 0;
    }
  } catch (error) {
    console.warn('Could not read article views:', error?.message || error);
  }
  return 0;
}

export function incrementArticleView(postId) {
  if (!postId) return;
  const key = String(postId);

  if (rtdb) {
    const viewRef = ref(rtdb, `articleViews/${key}/realViews`);
    runTransaction(viewRef, (currentViews) => (Number(currentViews) || 0) + 1).catch((error) => {
      console.warn('Could not increment view in RTDB:', error?.message || error);
    });
    return;
  }

  if (db) {
    const viewDocRef = doc(db, 'articleViews', key);
    setDoc(viewDocRef, { realViews: increment(1) }, { merge: true }).catch((error) => {
      console.warn('Could not increment view in Firestore:', error?.message || error);
    });
  }
}

export function useLiveViewCount(postId, elementId) {
  if (!postId || !elementId) return;
  const key = String(postId);

  if (rtdb) {
    const viewRef = ref(rtdb, `articleViews/${key}/realViews`);
    const unsubscribe = onValue(
      viewRef,
      (snapshot) => {
        const el = document.getElementById(elementId);
        if (el) el.innerHTML = renderViewCountMarkup(snapshot.val() || 0);
      },
      (error) => {
        console.warn('Could not sync live view count (RTDB):', error?.message || error);
      }
    );
    return unsubscribe;
  }

  if (db) {
    const viewDocRef = doc(db, 'articleViews', key);
    const unsubscribe = onSnapshot(
      viewDocRef,
      (snapshot) => {
        const el = document.getElementById(elementId);
        const count = snapshot.exists() ? Number(snapshot.data()?.realViews) || 0 : 0;
        if (el) el.innerHTML = renderViewCountMarkup(count);
      },
      (error) => {
        console.warn('Could not sync live view count (Firestore):', error?.message || error);
      }
    );
    return unsubscribe;
  }

  const el = document.getElementById(elementId);
  if (el) {
    el.innerHTML = renderViewCountMarkup(0);
  }
}
