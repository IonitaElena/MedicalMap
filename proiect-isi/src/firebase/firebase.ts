// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAcetvJ9L9wnrcI13W16kYVNACr6tcXG5g",
  authDomain: "proiect-isi-54c8b.firebaseapp.com",
  projectId: "proiect-isi-54c8b",
  storageBucket: "proiect-isi-54c8b.firebasestorage.app",
  messagingSenderId: "649954355837",
  appId: "1:649954355837:web:6ff50c184f2e6f9a161f14",
  measurementId: "G-91NWVYK8DH",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
