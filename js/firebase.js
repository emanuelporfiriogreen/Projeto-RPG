import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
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
  apiKey: "AIzaSyDTz1zlEkmChRJjYWo_Evy9TWLJPEviNx0",
  authDomain: "ordem-rpg-mesa-20165.firebaseapp.com",
  projectId: "ordem-rpg-mesa-20165",
  storageBucket: "ordem-rpg-mesa-20165.firebasestorage.app",
  messagingSenderId: "841807231156",
  appId: "1:841807231156:web:89857cb14c9a6a85d4ffe1",
  measurementId: "G-WNVQWZ0G8G"
};

let db = null;
try {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
} catch (e) {
  console.error("Erro ao iniciar Firebase:", e);
}

export {
  db,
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
