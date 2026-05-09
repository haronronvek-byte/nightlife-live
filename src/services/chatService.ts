import { db } from "./firebase";

import {
    collection,
    addDoc,
    serverTimestamp,
    query,
    where,
    getDocs,
    onSnapshot,
    orderBy,
    deleteDoc,
    doc,
    updateDoc,
    getDoc,
    limit,
} from "firebase/firestore";

/* 🔥 CREATE OR REUSE CHAT */

export const createChat =
    async (
        userA: string,
        userB: string
    ): Promise<string> => {

        try {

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

            /* ✅ existing */

            if (existing) {

                return existing.id;
            }

            /* ✅ create */

            const docRef =
                await addDoc(
                    collection(
                        db,
                        "chats"
                    ),
                    {
                        participants: [
                            userA,
                            userB,
                        ],

                        lastMessage:
                            "",

                        lastMessageAt:
                            serverTimestamp(),

                        createdAt:
                            serverTimestamp(),
                    }
                );

            return docRef.id;

        } catch (error) {

            console.log(
                "❌ createChat:",
                error
            );

            throw error;
        }
    };

/* 🔔 PUSH NOTIFICATION */

const sendPushNotification =
    async ({
        token,
        title,
        body,
        data,
    }: {
        token: string;
        title: string;
        body: string;
        data?: any;
    }) => {

        try {

            await fetch(
                "https://exp.host/--/api/v2/push/send",
                {
                    method: "POST",

                    headers: {
                        Accept:
                            "application/json",

                        "Accept-encoding":
                            "gzip, deflate",

                        "Content-Type":
                            "application/json",
                    },

                    body: JSON.stringify({
                        to: token,

                        sound:
                            "default",

                        title,

                        body,

                        priority:
                            "high",

                        data,
                    }),
                }
            );

        } catch (error) {

            console.log(
                "❌ push error:",
                error
            );
        }
    };

/* 💬 SEND MESSAGE */

export const sendMessage =
    async (
        chatId: string,
        senderId: string,
        text: string
    ) => {

        try {

            if (
                !text.trim()
            ) {
                return;
            }

            /* 🔥 create message */

            await addDoc(
                collection(
                    db,
                    "messages"
                ),
                {
                    chatId,

                    senderId,

                    text:
                        text.trim(),

                    seen: false,

                    createdAt:
                        serverTimestamp(),
                }
            );

            /* 🔥 update chat */

            await updateDoc(
                doc(
                    db,
                    "chats",
                    chatId
                ),
                {
                    lastMessage:
                        text.trim(),

                    lastMessageAt:
                        serverTimestamp(),
                }
            );

            /* 🔥 get chat */

            const chatDoc =
                await getDoc(
                    doc(
                        db,
                        "chats",
                        chatId
                    )
                );

            const chatData =
                chatDoc.data();

            if (!chatData) {
                return;
            }

            /* 👤 receiver */

            const receiverId =
                chatData.participants.find(
                    (
                        id: string
                    ) =>
                        id !==
                        senderId
                );

            if (!receiverId) {
                return;
            }

            /* 👤 sender */

            const senderDoc =
                await getDoc(
                    doc(
                        db,
                        "users",
                        senderId
                    )
                );

            const senderData =
                senderDoc.data();

            /* 🔔 push token */

            const tokenDoc =
                await getDoc(
                    doc(
                        db,
                        "pushTokens",
                        receiverId
                    )
                );

            const tokenData =
                tokenDoc.data();

            /* 🔔 push */

            if (
                tokenData?.token
            ) {

                await sendPushNotification({
                    token:
                        tokenData.token,

                    title:
                        senderData?.username ||
                        "New Message",

                    body:
                        text.trim(),

                    data: {
                        type:
                            "message",

                        chatId,

                        senderId,
                    },
                });
            }

            /* 🔔 in-app notification */

            await addDoc(
                collection(
                    db,
                    "notifications"
                ),
                {
                    userId:
                        receiverId,

                    type:
                        "message",

                    title:
                        senderData?.username ||
                        "New Message",

                    body:
                        text.trim(),

                    read: false,

                    chatId,

                    senderId,

                    createdAt:
                        serverTimestamp(),
                }
            );

        } catch (error) {

            console.log(
                "❌ sendMessage:",
                error
            );
        }
    };

/* 👀 MARK AS SEEN */

export const markChatAsSeen =
    async (
        chatId: string,
        currentUserId: string
    ) => {

        try {

            const q = query(
                collection(
                    db,
                    "messages"
                ),

                where(
                    "chatId",
                    "==",
                    chatId
                ),

                where(
                    "seen",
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

                        const data =
                            docSnap.data();

                        if (
                            data.senderId !==
                            currentUserId
                        ) {

                            await updateDoc(
                                doc(
                                    db,
                                    "messages",
                                    docSnap.id
                                ),
                                {
                                    seen:
                                        true,
                                }
                            );
                        }
                    }
                );

            await Promise.all(
                updates
            );

        } catch (error) {

            console.log(
                "❌ seen error:",
                error
            );
        }
    };

/* ❌ DELETE MESSAGE */

export const deleteMessage =
    async (
        messageId: string
    ) => {

        try {

            await deleteDoc(
                doc(
                    db,
                    "messages",
                    messageId
                )
            );

        } catch (error) {

            console.log(
                "❌ deleteMessage:",
                error
            );
        }
    };

/* 🔥 LIVE MESSAGES */

export const subscribeToMessages =
    (
        chatId: string,
        callback:
            (
                messages: any[]
            ) => void
    ) => {

        const q = query(
            collection(
                db,
                "messages"
            ),

            where(
                "chatId",
                "==",
                chatId
            ),

            orderBy(
                "createdAt",
                "asc"
            )
        );

        return onSnapshot(
            q,
            (
                snapshot
            ) => {

                const messages =
                    snapshot.docs.map(
                        (
                            docSnap
                        ) => ({
                            id:
                                docSnap.id,

                            ...docSnap.data(),
                        })
                    );

                callback(
                    messages
                );
            }
        );
    };

/* 💬 LIVE CHATS */

export const subscribeToChats =
    (
        userId: string,
        callback:
            (
                chats: any[]
            ) => void
    ) => {

        const q = query(
            collection(
                db,
                "chats"
            ),

            where(
                "participants",
                "array-contains",
                userId
            ),

            orderBy(
                "lastMessageAt",
                "desc"
            )
        );

        return onSnapshot(
            q,

            async (
                snapshot
            ) => {

                const chats =
                    await Promise.all(

                        snapshot.docs.map(
                            async (
                                docSnap
                            ) => {

                                const data =
                                    docSnap.data();

                                const otherUserId =
                                    data.participants.find(
                                        (
                                            id: string
                                        ) =>
                                            id !==
                                            userId
                                    );

                                let otherUser =
                                    null;

                                if (
                                    otherUserId
                                ) {

                                    const userDoc =
                                        await getDoc(
                                            doc(
                                                db,
                                                "users",
                                                otherUserId
                                            )
                                        );

                                    otherUser = {
                                        id:
                                            userDoc.id,

                                        ...userDoc.data(),
                                    };
                                }

                                /* 🔥 latest unread */

                                const unreadQuery =
                                    query(
                                        collection(
                                            db,
                                            "messages"
                                        ),

                                        where(
                                            "chatId",
                                            "==",
                                            docSnap.id
                                        ),

                                        where(
                                            "seen",
                                            "==",
                                            false
                                        ),

                                        orderBy(
                                            "createdAt",
                                            "desc"
                                        ),

                                        limit(
                                            50
                                        )
                                    );

                                const unreadSnapshot =
                                    await getDocs(
                                        unreadQuery
                                    );

                                const unreadCount =
                                    unreadSnapshot.docs.filter(
                                        (
                                            msg
                                        ) => {

                                            const msgData =
                                                msg.data();

                                            return (
                                                msgData.senderId !==
                                                userId
                                            );
                                        }
                                    ).length;

                                return {
                                    id:
                                        docSnap.id,

                                    ...data,

                                    otherUser,

                                    unreadCount,
                                };
                            }
                        )
                    );

                callback(
                    chats
                );
            }
        );
    };