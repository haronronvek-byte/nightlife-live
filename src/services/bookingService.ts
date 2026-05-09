import { db } from "./firebase";

import {
    collection,
    addDoc,
    deleteDoc,
    doc,
    query,
    where,
    getDocs,
    onSnapshot,
    serverTimestamp,
} from "firebase/firestore";

/* 🔥 ATTEND EVENT */
export const attendEvent = async ({
    userId,
    eventId,
    venueId,
}: {
    userId: string;
    eventId: string;
    venueId: string;
}) => {

    // prevent duplicates
    const q = query(
        collection(db, "event_attendees"),

        where("userId", "==", userId),

        where("eventId", "==", eventId)
    );

    const snapshot = await getDocs(q);

    // already attending
    if (!snapshot.empty) {
        return;
    }

    await addDoc(
        collection(db, "event_attendees"),
        {
            userId,

            eventId,

            venueId,

            createdAt:
                serverTimestamp(),
        }
    );
};

/* ❌ LEAVE EVENT */
export const leaveEvent = async ({
    userId,
    eventId,
}: {
    userId: string;
    eventId: string;
}) => {

    const q = query(
        collection(db, "event_attendees"),

        where("userId", "==", userId),

        where("eventId", "==", eventId)
    );

    const snapshot = await getDocs(q);

    const deletes = snapshot.docs.map(
        async (docSnap) => {

            await deleteDoc(
                doc(
                    db,
                    "event_attendees",
                    docSnap.id
                )
            );
        }
    );

    await Promise.all(deletes);
};

/* 🔥 LIVE EVENT ATTENDEES */
export const subscribeToEventAttendees =
    (
        eventId: string,

        callback: (
            attendees: any[]
        ) => void
    ) => {

        const q = query(
            collection(
                db,
                "event_attendees"
            ),

            where(
                "eventId",
                "==",
                eventId
            )
        );

        return onSnapshot(
            q,
            (snapshot) => {

                const attendees =
                    snapshot.docs.map(
                        (docSnap) => ({
                            id: docSnap.id,
                            ...docSnap.data(),
                        })
                    );

                callback(attendees);
            }
        );
    };

/* 👀 CHECK USER ATTENDING */
export const isUserAttending =
    async ({
        userId,
        eventId,
    }: {
        userId: string;
        eventId: string;
    }) => {

        const q = query(
            collection(
                db,
                "event_attendees"
            ),

            where(
                "userId",
                "==",
                userId
            ),

            where(
                "eventId",
                "==",
                eventId
            )
        );

        const snapshot =
            await getDocs(q);

        return !snapshot.empty;
    };

/* 🎉 USER EVENT HISTORY */
export const getUserEvents =
    async (
        userId: string
    ) => {

        const q = query(
            collection(
                db,
                "event_attendees"
            ),

            where(
                "userId",
                "==",
                userId
            )
        );

        const snapshot =
            await getDocs(q);

        return snapshot.docs.map(
            (docSnap) => ({
                id: docSnap.id,
                ...docSnap.data(),
            })
        );
    };