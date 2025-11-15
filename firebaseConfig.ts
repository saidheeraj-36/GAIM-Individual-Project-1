// firebaseConfig.ts
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC0IhwzWES2qACcDLOAyAQeU4qUqTgW3J8",
  authDomain: "shivam-bhai-juice-center.firebaseapp.com",
  projectId: "shivam-bhai-juice-center",
  storageBucket: "shivam-bhai-juice-center.firebasestorage.app",
  messagingSenderId: "690230089224",
  appId: "1:690230089224:web:94f5a4ecfcfffe2df4a3bd",
  measurementId: "G-41JTD8WX2N"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };