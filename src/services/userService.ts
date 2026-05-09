import { db } from "./firebase";
import {
    collection,
    query,
    getDocs,
    orderBy,
    startAt,
    endAt,
    doc,
    getDoc,
} from "firebase/firestore";

/* ✅ TYPE */
export type User = {
    id: string;
    username?: string;
    name?: string;
    profileImage?: string;
};

/* 🔍 SEARCH USERS */
export const searchUsers = async (search: string): Promise<User[]> => {
    if (!search) return [];

    const q = query(
        collection(db, "users"),
        orderBy("username"),
        startAt(search.toLowerCase()),
        endAt(search.toLowerCase() + "\uf8ff")
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
    })) as User[];
};

/* 👤 GET USER BY ID */
export const getUserById = async (userId: string): Promise<User | null> => {
    const ref = doc(db, "users", userId);
    const snap = await getDoc(ref);

    if (!snap.exists()) return null;

    return {
        id: snap.id,
        ...snap.data(),
    } as User;
};