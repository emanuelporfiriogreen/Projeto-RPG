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
  apiKey: "AIzaSyDTz1zlEkmChRJjYWo_Evy9TWlJPEviNx0",
  authDomain: "ordem-rpg-mesa-20165.firebaseapp.com",
  projectId: "ordem-rpg-mesa-20165",
  storageBucket: "ordem-rpg-mesa-20165.firebasestorage.app",
  messagingSenderId: "841807231156",
  appId: "1:841807231156:web:09857cb14c9a6a85d4ffe1",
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
