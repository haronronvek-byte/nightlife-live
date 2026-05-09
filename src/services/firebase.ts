import {
    initializeApp,
    getApps,
    getApp,
} from "firebase/app";

import {
    initializeAuth,
    getReactNativePersistence,
    getAuth,
} from "firebase/auth";

import AsyncStorage
    from "@react-native-async-storage/async-storage";

import {
    getFirestore,
} from "firebase/firestore";

import {
    getStorage,
} from "firebase/storage";

/* 🔥 CONFIG */

const firebaseConfig = {

    apiKey:
        "AIzaSyDTenpBIeEr_9ciC3RVpzn8okrpWtMNhAg",

    authDomain:
        "nightlife-bournemouth.firebaseapp.com",

    projectId:
        "nightlife-bournemouth",

    storageBucket:
        "nightlife-bournemouth.firebasestorage.app",

    messagingSenderId:
        "114897815079",

    appId:
        "1:114897815079:web:9e0d6f72572a130559a402",
};

/* 🔥 APP */

const app =
    getApps().length === 0
        ? initializeApp(firebaseConfig)
        : getApp();

/* 🔥 AUTH */

export const auth =
    getApps().length === 1
        ? initializeAuth(app, {
            persistence:
                getReactNativePersistence(
                    AsyncStorage
                ),
        })
        : getAuth(app);

/* 🔥 DATABASE */

export const db =
    getFirestore(app);

/* 🔥 STORAGE */

export const storage =
    getStorage(app);