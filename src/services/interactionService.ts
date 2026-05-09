import { db } from "./firebase";

import {
    collection,
    addDoc,
    serverTimestamp,
    query,
    where,
    getDocs,
    updateDoc,
    doc,
    getDoc,
    setDoc,
} from "firebase/firestore";

import {
    createChat,
} from "./chatService";

/* ❤️ ADD FRIEND */

const addFriend =
    async (
        userA: string,
        userB: string
    ) => {

        const userADoc =
            doc(
                db,
                "users",
                userA
            );

        const userBDoc =
            doc(
                db,
                "users",
                userB
            );

        const snapA =
            await getDoc(
                userADoc
            );

        const snapB =
            await getDoc(
                userBDoc
            );

        const dataA =
            snapA.data();

        const dataB =
            snapB.data();

        const friendsA =
            dataA?.friends || [];

        const friendsB =
            dataB?.friends || [];

        /* ✅ avoid duplicates */

        if (
            !friendsA.includes(
                userB
            )
        ) {

            friendsA.push(
                userB
            );
        }

        if (
            !friendsB.includes(
                userA
            )
        ) {

            friendsB.push(
                userA
            );
        }

        await setDoc(
            userADoc,
            {
                friends:
                    friendsA,
            },
            {
                merge: true,
            }
        );

        await setDoc(
            userBDoc,
            {
                friends:
                    friendsB,
            },
            {
                merge: true,
            }
        );
    };

/* 💬 EXISTING CHAT */

const getExistingChat =
    async (
        userA: string,
        userB: string
    ) => {

        const q = query(
            collection(
                db,
                "chats"
            ),

            where(
                "participants",
                "array-contains",
                userA
            )
        );

        const snapshot =
            await getDocs(q);

        const existing =
            snapshot.docs.find(
                (
                    docSnap
                ) => {

                    const data =
                        docSnap.data();

                    return (
                        data.participants?.includes(
                            userA
                        ) &&
                        data.participants?.includes(
                            userB
                        )
                    );
                }
            );

        return existing
            ? existing.id
            : null;
    };

/* 🔥 SEND INTERACTION */

export const sendInteraction =
    async (
        fromUserId: string,
        toUserId: string,
        venueId: string,
        type:
            | "hi"
            | "shots"
            | "friend"
    ): Promise<{
        match: boolean;
        chatId?: string;
    }> => {

        try {

            /* ❌ prevent self */

            if (
                fromUserId ===
                toUserId
            ) {

                return {
                    match: false,
                };
            }

            /* 🔍 already sent same interaction */

            const existingInteraction =
                query(
                    collection(
                        db,
                        "interactions"
                    ),

                    where(
                        "fromUserId",
                        "==",
                        fromUserId
                    ),

                    where(
                        "toUserId",
                        "==",
                        toUserId
                    ),

                    where(
                        "type",
                        "==",
                        type
                    )
                );

            const existingSnapshot =
                await getDocs(
                    existingInteraction
                );

            if (
                !existingSnapshot.empty
            ) {

                return {
                    match: false,
                };
            }

            /* 🔍 reverse interaction */

            const reverseQuery =
                query(
                    collection(
                        db,
                        "interactions"
                    ),

                    where(
                        "fromUserId",
                        "==",
                        toUserId
                    ),

                    where(
                        "toUserId",
                        "==",
                        fromUserId
                    ),

                    where(
                        "type",
                        "==",
                        type
                    )
                );

            const reverseSnapshot =
                await getDocs(
                    reverseQuery
                );

            /* ❤️ ONLY friend = match */

            const isMatch =
                type ===
                "friend" &&
                !reverseSnapshot.empty;

            /* 🔥 MATCH */

            if (isMatch) {

                const reverseDoc =
                    reverseSnapshot.docs[0];

                /* ✅ accept reverse */

                await updateDoc(
                    reverseDoc.ref,
                    {
                        status:
                            "accepted",
                    }
                );

                /* ✅ save accepted */

                await addDoc(
                    collection(
                        db,
                        "interactions"
                    ),
                    {
                        fromUserId,
                        toUserId,
                        venueId,
                        type,
                        status:
                            "accepted",
                        createdAt:
                            serverTimestamp(),
                    }
                );

                /* ❤️ save friendship */

                await addFriend(
                    fromUserId,
                    toUserId
                );

                /* 💬 existing chat? */

                let chatId =
                    await getExistingChat(
                        fromUserId,
                        toUserId
                    );

                /* 💬 create if missing */

                if (!chatId) {

                    chatId =
                        await createChat(
                            fromUserId,
                            toUserId
                        );
                }

                /* 🔔 future notification hook */
                /*
                await sendPushNotification({
                    userId: toUserId,
                    title: "🔥 New Match!",
                    body: "You matched with someone nearby",
                });
                */

                return {
                    match: true,
                    chatId,
                };
            }

            /* 📨 normal interaction */

            await addDoc(
                collection(
                    db,
                    "interactions"
                ),
                {
                    fromUserId,
                    toUserId,
                    venueId,
                    type,
                    status:
                        "pending",
                    createdAt:
                        serverTimestamp(),
                }
            );

            /* 🔔 future notification hook */
            /*
            await sendPushNotification({
                userId: toUserId,
                title: "👋 New Interaction",
                body: `${type} received`,
            });
            */

            return {
                match: false,
            };

        } catch (error) {

            console.log(
                "❌ interaction error:",
                error
            );

            return {
                match: false,
            };
        }
    };