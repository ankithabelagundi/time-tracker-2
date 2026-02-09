import { initializeApp } from "firebase/app"
import { getAuth, GoogleAuthProvider } from "firebase/auth"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: "AIzaSyCbBI5z-PRmxZ7WxeA_ujowrv3lFQ5uKZE",
  authDomain: "time-tracker-96902.firebaseapp.com",
  projectId: "time-tracker-96902",
  storageBucket: "time-tracker-96902.firebasestorage.app",
  messagingSenderId: "725874772655",
  appId: "1:725874772655:web:cd433355146efe7db6a25a",
  measurementId: "G-XJ7GXEP0GY"
};



const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const provider = new GoogleAuthProvider()
export const db = getFirestore(app)
