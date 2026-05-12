// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCGoBuwSZddQhiVh0ME_gd90OW68GLdWYQ",
  authDomain: "ai-philosophy-app.firebaseapp.com",
  projectId: "ai-philosophy-app",
  storageBucket: "ai-philosophy-app.firebasestorage.app",
  messagingSenderId: "399480952835",
  appId: "1:399480952835:web:bb617b0ab0b6ba293a5636"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);