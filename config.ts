import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCTnNCM0adP7ruGsUS6FIxq25HKOrmbXLw",
  authDomain: "breast-cancer-detection-bfb7f.firebaseapp.com",
  projectId: "breast-cancer-detection-bfb7f",
  storageBucket: "breast-cancer-detection-bfb7f.firebasestorage.app",
  messagingSenderId: "296005786910",
  appId: "1:296005786910:web:01fbf59dba87578f4c3d0f",
  measurementId: "G-M98P43ZW2E"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;