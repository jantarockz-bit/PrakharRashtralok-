import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyD0iWOBuhNX8Crgf7ULApcXuHT3p80FKtk",
  authDomain: "jantarockz-bb45f.firebaseapp.com",
  databaseURL: "https://jantarockz-bb45f-default-rtdb.firebaseio.com",
  projectId: "jantarockz-bb45f",
  storageBucket: "jantarockz-bb45f.firebasestorage.app",
  messagingSenderId: "984932598428",
  appId: "1:984932598428:web:e62f0c5b1bb75f2035a359"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);

export const rtdb = getDatabase(app);
