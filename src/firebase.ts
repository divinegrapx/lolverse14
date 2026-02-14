// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC1bUsQdGD798lnv_NqRqjMTVYsGyaDHB4",
  authDomain: "lolversefinal-16a5e.firebaseapp.com",
  projectId: "lolversefinal-16a5e",
  storageBucket: "lolversefinal-16a5e.firebasestorage.app",
  messagingSenderId: "107285722229",
  appId: "1:107285722229:web:51b61c74a0a938660b343c",
  measurementId: "G-04RGFRSPX4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);