import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Configuração do seu aplicativo web Firebase
const firebaseConfig = {
    apiKey: "AIzaSyAOY5dop4wU2p1EOF63tH6z63K2D8iwK2U",
    authDomain: "gestao-eletrica-c2604.firebaseapp.com",
    projectId: "gestao-eletrica-c2604",
    storageBucket: "gestao-eletrica-c2604.firebasestorage.app",
    messagingSenderId: "661962930847",
    appId: "1:661962930847:web:f997848ba4ccfa3a48c0aa"
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);

// Exporta os serviços que vamos usar
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage, firebaseConfig };
