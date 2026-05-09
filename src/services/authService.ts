import { auth, db } from "./firebase";
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    User,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";


// ✅ REGISTER USER
export const registerUser = async (
    email: string,
    password: string
): Promise<User> => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // 🔥 Save user profile in Firestore
        await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            email: user.email,
            createdAt: serverTimestamp(), // ✅ better than new Date()
            friends: [],
        });

        console.log("✅ User saved to DB:", user.uid);

        return user;

    } catch (error: any) {
        console.log("❌ Register error:", error.code);

        switch (error.code) {
            case "auth/email-already-in-use":
                throw new Error("Email already in use. Try logging in.");

            case "auth/invalid-email":
                throw new Error("Invalid email address.");

            case "auth/weak-password":
                throw new Error("Password should be at least 6 characters.");

            default:
                throw new Error("Something went wrong during registration.");
        }
    }
};


// ✅ LOGIN USER
export const loginUser = async (
    email: string,
    password: string
): Promise<User> => {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // 🔍 Fetch user profile from Firestore
        const userRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userRef);

        if (!userDoc.exists()) {
            // ⚠️ Safety: create profile if missing
            await setDoc(userRef, {
                uid: user.uid,
                email: user.email,
                createdAt: serverTimestamp(),
                friends: [],
            });

            console.log("⚠️ Missing profile → created new one");
        } else {
            console.log("✅ User data:", userDoc.data());
        }

        return user;

    } catch (error: any) {
        console.log("❌ Login error:", error.code);

        switch (error.code) {
            case "auth/user-not-found":
                throw new Error("No account found with this email.");

            case "auth/wrong-password":
                throw new Error("Incorrect password.");

            case "auth/invalid-credential":
                throw new Error("Invalid login credentials.");

            default:
                throw new Error("Login failed. Try again.");
        }
    }
};