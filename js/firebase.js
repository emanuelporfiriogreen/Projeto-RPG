import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  initializeFirestore,
  doc,
  getDoc,
  collection,
  onSnapshot,
  setDoc,
  deleteDoc,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "SUA_API_KEY_REAL",
  authDomain: "ordem-rpg-mesa.firebaseapp.com",
  projectId: "ordem-rpg-mesa",
  storageBucket: "ordem-rpg-mesa.firebasestorage.app",
  messagingSenderId: "SEU_SENDER_ID",
  appId: "SEU_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  useFetchStreams: false
});

export {
  doc,
  getDoc,
  collection,
  onSnapshot,
  setDoc,
  deleteDoc,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit
};
