// Firebase Configuration - Modular SDK v12.17.1
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-app.js";
import {
  getDatabase,
  ref,
  push,
  set,
  update,
  remove,
  onValue,
  get,
  query,
  orderByChild,
  equalTo,
  limitToLast
} from "https://www.gstatic.com/firebasejs/12.17.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyDZqfcDIjivtzR08qNjVjz20HbLTmE25Ho",
  authDomain: "hospital-demo-75234.firebaseapp.com",
  databaseURL: "https://hospital-demo-75234-default-rtdb.firebaseio.com",
  projectId: "hospital-demo-75234",
  storageBucket: "hospital-demo-75234.firebasestorage.app",
  messagingSenderId: "748278377905",
  appId: "1:748278377905:web:fcbfb7be85556cea35e190"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export {
  db,
  ref,
  push,
  set,
  update,
  remove,
  onValue,
  get,
  query,
  orderByChild,
  equalTo,
  limitToLast
};
