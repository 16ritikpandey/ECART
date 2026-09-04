import {getAuth, GoogleAuthProvider} from "firebase/auth"
import { initializeApp } from "firebase/app";
const firebaseConfig = {
  apiKey: "AIzaSyCOUlEilFZ64TLEU1LC-ze8_jkX9nOZXXs",
  authDomain: "ecart-e070e.firebaseapp.com",
  projectId: "ecart-e070e",
  storageBucket: "ecart-e070e.firebasestorage.app",
  messagingSenderId: "863769682556",
  appId: "1:863769682556:web:eeb28e3f701edfe2719ff9",
  measurementId: "G-J00F67C3P1"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app)
const provider = new GoogleAuthProvider()
provider.setCustomParameters({
  prompt: "select_account"
})


export {auth , provider}