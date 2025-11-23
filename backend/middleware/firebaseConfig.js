const { initializeApp } = require("firebase/app");
const { initializeAuth } = require("firebase/auth");
const { getFirestore } = require("firebase/firestore");
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAFxReKnXPKHd0GjPSapygaUpsfKqCQ1m0",
  authDomain: "deployment-c4e46.firebaseapp.com",
  projectId: "deployment-c4e46",
  storageBucket: "deployment-c4e46.appspot.com",
  messagingSenderId: "942792997106",
  appId: "1:942792997106:web:2757e3f87d342b99baf86b",
  measurementId: "G-NCRQLNDX2D",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = initializeAuth(app);
const db = getFirestore(app);
module.exports= { auth, app, db };
