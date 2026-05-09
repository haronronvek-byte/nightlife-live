import { db } from "./firebase";
import {
    doc,
    setDoc,
    serverTimestamp,
    collection,
    onSnapshot,
    query,
} from "firebase/firestore";

/* ✅ TYPES */
export type Presence = {
    id: string;
    venueId: string;
    updatedAt: any;
};

/* ✅ UPDATE USER PRESENCE */
export const updatePresence = async (userId: string, venueId: string) => {
    await setDoc(doc(db, "presence", userId), {
        venueId,
        updatedAt: serverTimestamp(),
    });
};

/* 🔥 LIVE PRESENCE LISTENER */
export const subscribeToPresence = (
    callback: (data: Presence[]) => void
) => {
    const q = query(collection(db, "presence"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
        const now = Date.now();

        const presenceData: Presence[] = snapshot.docs
            .map((doc) => ({
                id: doc.id,
                ...(doc.data() as Omit<Presence, "id">),
            }))
            .filter((p) => {
                if (!p.updatedAt?.seconds) return false;

                const lastUpdate = p.updatedAt.seconds * 1000;
                return now - lastUpdate < 5 * 60 * 1000;
            });

        callback(presenceData);
    });

    return unsubscribe;
};