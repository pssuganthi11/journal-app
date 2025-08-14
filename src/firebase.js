
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";


const firebaseConfig = {
  apiKey: "AIzaSyD5W-uJTZIwJgEVd2ybq6V5sPnVR9_Fe0c",
  authDomain: "daily-journal-b8533.firebaseapp.com",
  projectId: "daily-journal-b8533",
  storageBucket: "daily-journal-b8533.appspot.com",
  messagingSenderId: "707036465764",
  appId: "1:707036465764:web:1ce533082fbfd5a05a6d71",
  measurementId: "G-D8GBXRE1JS"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();

export const db = getFirestore(app);
