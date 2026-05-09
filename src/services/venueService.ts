import {
    collection,
    getDocs,
    addDoc,
    serverTimestamp,
    query,
    where,
    onSnapshot,
    doc,
    getDoc,
    limit,
    orderBy,
    updateDoc,
    deleteDoc,
} from "firebase/firestore";

import { db } from "./firebase";

import { Venue } from "@/src/types/venue";

/* 🔥 GET ALL VENUES */


export const getVenues =
    async (): Promise<Venue[]> => {

        const snapshot =
            await getDocs(
                collection(
                    db,
                    "venues"
                )
            );

        return snapshot.docs.map(
            (docSnap) => ({

                id: docSnap.id,

                ...docSnap.data(),

            } as Venue)
        );
    };
/* ⭐ GET FEATURED VENUES */

export const getFeaturedVenues =
    async (): Promise<Venue[]> => {

        const q = query(
            collection(db, "venues"),
            where(
                "featured",
                "==",
                true
            ),
            limit(10)
        );

        const snapshot =
            await getDocs(q);

        return snapshot.docs.map(
            (docSnap) => ({

                id: docSnap.id,

                ...docSnap.data(),

            } as Venue)
        );
    };

/* 🏙️ GET SINGLE VENUE */

export const getVenueById =
    async (
        venueId: string
    ): Promise<Venue | null> => {

        const venueDoc =
            await getDoc(
                doc(
                    db,
                    "venues",
                    venueId
                )
            );

        if (!venueDoc.exists()) {
            return null;
        }

        return {

            id: venueDoc.id,

            ...venueDoc.data(),

        } as Venue;
    };

/* 🏙️ CREATE VENUE */

export const createVenue =
    async ({
        name,
        description,
        address,
        city,
        category,
        image,
        gallery,
        musicGenres,
        tags,
        openingHours,
        instagram,
        website,
        latitude,
        longitude,
        featured = false,
        verified = false,
    }: Partial<Venue>) => {

        const docRef =
            await addDoc(
                collection(
                    db,
                    "venues"
                ),
                {
                    name:
                        name || "",

                    description:
                        description || "",

                    address:
                        address || "",

                    city:
                        city || "",

                    category:
                        category || "",

                    image:
                        image || "",

                    gallery:
                        gallery || [],

                    musicGenres:
                        musicGenres || [],

                    tags:
                        tags || [],

                    openingHours:
                        openingHours || "",

                    instagram:
                        instagram || "",

                    website:
                        website || "",

                    latitude:
                        latitude || null,

                    longitude:
                        longitude || null,

                    featured,

                    verified,

                    rating: 0,

                    createdAt:
                        serverTimestamp(),
                }
            );

        return docRef.id;
    };

/* 🎉 CREATE EVENT */

export const createEvent =
    async ({
        venueId,
        title,
        description,
        date,
        category,
        image,
        price = 0,
        musicGenres = [],
    }: any) => {

        const docRef =
            await addDoc(
                collection(
                    db,
                    "events"
                ),
                {
                    venueId,

                    title:
                        title || "",

                    description:
                        description || "",

                    category:
                        category || "",

                    image:
                        image || "",

                    date:
                        date || "",

                    price,

                    musicGenres,

                    attendees: [],

                    createdAt:
                        serverTimestamp(),
                }
            );

        return docRef.id;
    };

/* 🔥 GET EVENTS */

export const getEvents =
    async () => {

        const q = query(
            collection(db, "events"),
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
    };

/* 🔥 GET EVENT */

export const getEventById =
    async (
        eventId: string
    ): Promise<any | null> => {

        const eventDoc =
            await getDoc(
                doc(
                    db,
                    "events",
                    eventId
                )
            );

        if (!eventDoc.exists()) {
            return null;
        }

        return {
            id: eventDoc.id,
            ...(eventDoc.data() as any),
        };
    };

/* 🎟️ ATTEND EVENT */

export const attendEvent =
    async (
        userId: string,
        eventId: string
    ) => {

        await addDoc(
            collection(
                db,
                "eventAttendees"
            ),
            {
                userId,

                eventId,

                createdAt:
                    serverTimestamp(),
            }
        );
    };

/* 🎉 LIVE EVENTS */

export const subscribeToEvents =
    (
        callback:
            (events: any[]) => void
    ) => {

        const q = query(
            collection(
                db,
                "events"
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

/* 🎉 LIVE VENUE EVENTS */

export const subscribeToVenueEvents =
    (
        venueId: string,
        callback:
            (events: any[]) => void
    ) => {

        const q = query(
            collection(
                db,
                "events"
            ),

            where(
                "venueId",
                "==",
                venueId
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

/* ✏️ UPDATE VENUE */

export const updateVenue =
    async (
        venueId: string,
        data: any
    ) => {

        try {

            const ref = doc(
                db,
                "venues",
                venueId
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

/* ❌ DELETE VENUE */

export const deleteVenue =
    async (
        venueId: string
    ) => {

        try {

            const ref = doc(
                db,
                "venues",
                venueId
            );

            await deleteDoc(ref);

        } catch (e) {

            console.log(e);

            throw e;
        }
    };
/* 🏙️ LIVE VENUES */

export const subscribeToVenues = (
    callback: (venues: any[]) => void
) => {

    return onSnapshot(
        collection(db, "venues"),

        (snapshot) => {

            const venues =
                snapshot.docs.map((docSnap) => {

                    const data =
                        docSnap.data();

                    return {
                        id: docSnap.id,
                        ...data,
                    };
                });

            console.log(
                "🔥 LIVE VENUES:",
                venues
            );

            callback(venues);
        }
    );
};