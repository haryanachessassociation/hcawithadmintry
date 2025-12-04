// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBcrMAVXHxc25LJOsfv4zo7KwWpGc8d4no",
    authDomain: "haryana-chess-association.firebaseapp.com",
    projectId: "haryana-chess-association",
    storageBucket: "haryana-chess-association.firebasestorage.app",
    messagingSenderId: "742197293792",
    appId: "1:742197293792:web:b6de5091615ec9178a1685"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
