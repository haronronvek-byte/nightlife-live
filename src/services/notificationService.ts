import {
    collection,
    addDoc,
    serverTimestamp,
    query,
    where,
    onSnapshot,
    orderBy,
    updateDoc,
    deleteDoc,
    doc,
    getDocs,
    setDoc,
} from "firebase/firestore";

import * as Notifications
    from "expo-notifications";

import { db }
    from "./firebase";

/* 🔔 PUSH HANDLER */

Notifications
    .setNotificationHandler({

        handleNotification:
            async () => ({

                shouldShowBanner:
                    true,

                shouldPlaySound:
                    true,

                shouldSetBadge:
                    true,

                shouldShowList:
                    true,
            }),
    });

/* 🔥 SAVE PUSH TOKEN */

export const savePushToken =
    async (
        userId: string,
        token: string
    ) => {

        await setDoc(
            doc(db, "pushTokens", userId),
            {
                token,

                updatedAt:
                    serverTimestamp(),
            }
        );
    };

/* 🔔 CREATE NOTIFICATION */

export const createNotification =
    async ({
        userId,
        type,
        title,
        body,
        data = {},
    }: {
        userId: string;
        type: string;
        title: string;
        body: string;
        data?: any;
    }) => {

        /* 🔥 SAVE IN FIRESTORE */

        await addDoc(
            collection(
                db,
                "notifications"
            ),

            {
                userId,

                type,

                title,

                body,

                data,

                read: false,

                createdAt:
                    serverTimestamp(),
            }
        );

        /* 🔥 LOCAL PUSH */

        await Notifications
            .scheduleNotificationAsync({

                content: {

                    title,

                    body,

                    data,
                },

                trigger: null,
            });
    };

/* 🔥 LIVE NOTIFICATIONS */

export const subscribeToNotifications =
    (
        userId: string,

        callback: (
            notifications: any[]
        ) => void
    ) => {

        const q = query(

            collection(
                db,
                "notifications"
            ),

            where(
                "userId",
                "==",
                userId
            ),

            orderBy(
                "createdAt",
                "desc"
            )
        );

        return onSnapshot(
            q,

            (snapshot) => {

                const notifications =
                    snapshot.docs.map(
                        (docSnap) => ({

                            id:
                                docSnap.id,

                            ...docSnap.data(),
                        })
                    );

                callback(
                    notifications
                );
            }
        );
    };

/* 🔴 UNREAD COUNT */

export const subscribeToUnreadNotifications =
    (
        userId: string,

        callback: (
            count: number
        ) => void
    ) => {

        const q = query(

            collection(
                db,
                "notifications"
            ),

            where(
                "userId",
                "==",
                userId
            ),

            where(
                "read",
                "==",
                false
            )
        );

        return onSnapshot(
            q,

            (snapshot) => {

                callback(
                    snapshot.size
                );
            }
        );
    };

/* 👀 MARK ONE READ */

export const markNotificationAsRead =
    async (
        notificationId: string
    ) => {

        await updateDoc(

            doc(
                db,
                "notifications",
                notificationId
            ),

            {
                read: true,
            }
        );
    };

/* 👀 MARK ALL READ */

export const markAllNotificationsAsRead =
    async (
        userId: string
    ) => {

        const q = query(

            collection(
                db,
                "notifications"
            ),

            where(
                "userId",
                "==",
                userId
            ),

            where(
                "read",
                "==",
                false
            )
        );

        const snapshot =
            await getDocs(q);

        const updates =
            snapshot.docs.map(
                async (
                    docSnap
                ) => {

                    await updateDoc(

                        doc(
                            db,
                            "notifications",
                            docSnap.id
                        ),

                        {
                            read: true,
                        }
                    );
                }
            );

        await Promise.all(
            updates
        );
    };

/* ❌ DELETE */

export const deleteNotification =
    async (
        notificationId: string
    ) => {

        await deleteDoc(

            doc(
                db,
                "notifications",
                notificationId
            )
        );
    };

/* 🧹 CLEAR ALL */

export const clearNotifications =
    async (
        userId: string
    ) => {

        const q = query(

            collection(
                db,
                "notifications"
            ),

            where(
                "userId",
                "==",
                userId
            )
        );

        const snapshot =
            await getDocs(q);

        const deletes =
            snapshot.docs.map(
                async (
                    docSnap
                ) => {

                    await deleteDoc(

                        doc(
                            db,
                            "notifications",
                            docSnap.id
                        )
                    );
                }
            );

        await Promise.all(
            deletes
        );
    };