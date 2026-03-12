import { initializeApp } from "firebase/app";
// FIXED: Brought back signInWithPopup and removed redirect logic
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAf808hh5d8OtLQRohnai8eFcOVGmmOBuk",
  authDomain: "custom-calendar-e2bd2.firebaseapp.com",
  projectId: "custom-calendar-e2bd2",
  storageBucket: "custom-calendar-e2bd2.firebasestorage.app",
  messagingSenderId: "649505681408",
  appId: "1:649505681408:web:5db43b6e335fc63e7268e5",
  measurementId: "G-9692ML4L37"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth & Firestore
export const auth = getAuth(app);
export const db = getFirestore(app);

// Setup Google Login Provider
const googleProvider = new GoogleAuthProvider();

export const logInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    console.log("Successfully logged in as:", result.user.displayName);
  } catch (error) {
    console.error("Error signing in with Google:", error);
    alert("Login failed: " + error.message);
  }
};

export const logOut = async () => {
  try {
    await signOut(auth);
    console.log("Successfully logged out");
  } catch (error) {
    console.error("Error signing out:", error);
  }
};