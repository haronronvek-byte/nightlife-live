import {
    collection,
    addDoc,
    getDocs,
    doc,
    updateDoc,
    deleteDoc,
    getDoc,
    query,
    orderBy,
    where,
    serverTimestamp,
    onSnapshot,
    limit,
} from "firebase/firestore";

import { db } from "./firebase";

/* 🔥 COLLECTION */

const EVENTS_COLLECTION =
    "events";

/* 📥 GET ALL EVENTS */

export const getEvents =
    async () => {

        try {

            const q = query(
                collection(
                    db,
                    EVENTS_COLLECTION
                ),

                where(
                    "active",
                    "==",
                    true
                ),

                orderBy(
                    "createdAt",
                    "desc"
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

        } catch (e) {

            console.log(e);

            return [];
        }
    };

/* ⭐ FEATURED EVENTS */

export const getFeaturedEvents =
    async () => {

        try {

            const q = query(
                collection(
                    db,
                    EVENTS_COLLECTION
                ),

                where(
                    "featured",
                    "==",
                    true
                ),

                where(
                    "active",
                    "==",
                    true
                ),

                orderBy(
                    "createdAt",
                    "desc"
                ),

                limit(10)
            );

            const snapshot =
                await getDocs(q);

            return snapshot.docs.map(
                (docSnap) => ({
                    id: docSnap.id,
                    ...docSnap.data(),
                })
            );

        } catch (e) {

            console.log(e);

            return [];
        }
    };

/* 📍 GET SINGLE EVENT */

export const getEventById =
    async (
        eventId: string
    ) => {

        try {

            const ref = doc(
                db,
                EVENTS_COLLECTION,
                eventId
            );

            const snapshot =
                await getDoc(ref);

            if (!snapshot.exists()) {
                return null;
            }

            return {
                id: snapshot.id,
                ...snapshot.data(),
            };

        } catch (e) {

            console.log(e);

            return null;
        }
    };

/* 🎉 GET VENUE EVENTS */

export const getVenueEvents =
    async (
        venueId: string
    ) => {

        try {

            const q = query(
                collection(
                    db,
                    EVENTS_COLLECTION
                ),

                where(
                    "venueId",
                    "==",
                    venueId
                ),

                where(
                    "active",
                    "==",
                    true
                ),

                orderBy(
                    "createdAt",
                    "desc"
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

        } catch (e) {

            console.log(e);

            return [];
        }
    };

/* 🔴 LIVE EVENTS */

export const subscribeToEvents =
    (
        callback:
            (events: any[]) => void
    ) => {

        const q = query(
            collection(
                db,
                EVENTS_COLLECTION
            ),

            where(
                "active",
                "==",
                true
            ),

            orderBy(
                "createdAt",
                "desc"
            )
        );

        return onSnapshot(
            q,
            (snapshot) => {

                const events =
                    snapshot.docs.map(
                        (docSnap) => ({
                            id:
                                docSnap.id,

                            ...docSnap.data(),
                        })
                    );

                callback(events);
            }
        );
    };

/* 🔴 LIVE VENUE EVENTS */

export const subscribeToVenueEvents =
    (
        venueId: string,

        callback:
            (events: any[]) => void
    ) => {

        const q = query(
            collection(
                db,
                EVENTS_COLLECTION
            ),

            where(
                "venueId",
                "==",
                venueId
            ),

            where(
                "active",
                "==",
                true
            ),

            orderBy(
                "createdAt",
                "desc"
            )
        );

        return onSnapshot(
            q,
            (snapshot) => {

                const events =
                    snapshot.docs.map(
                        (docSnap) => ({
                            id:
                                docSnap.id,

                            ...docSnap.data(),
                        })
                    );

                callback(events);
            }
        );
    };

/* ➕ CREATE EVENT */

export const createEvent =
    async (
        data: any
    ) => {

        try {

            const docRef =
                await addDoc(
                    collection(
                        db,
                        EVENTS_COLLECTION
                    ),

                    {
                        ...data,

                        active:
                            data.active ?? true,

                        featured:
                            data.featured ?? false,

                        attendees:
                            [],

                        createdAt:
                            serverTimestamp(),
                    }
                );

            return docRef.id;

        } catch (e) {

            console.log(e);

            throw e;
        }
    };

/* ✏️ UPDATE EVENT */

export const updateEvent =
    async (
        eventId: string,

        data: any
    ) => {

        try {

            const ref = doc(
                db,
                EVENTS_COLLECTION,
                eventId
            );

            await updateDoc(
                ref,
                {
                    ...data,
                }
            );

        } catch (e) {

            console.log(e);

            throw e;
        }
    };

/* ❌ DELETE EVENT */

export const deleteEvent =
    async (
        eventId: string
    ) => {

        try {

            const ref = doc(
                db,
                EVENTS_COLLECTION,
                eventId
            );

            await deleteDoc(ref);

        } catch (e) {

            console.log(e);

            throw e;
        }
    };