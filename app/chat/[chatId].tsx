import { useEffect, useRef, useState } from "react";

import {
    View,
    TextInput,
    Text,
    FlatList,
    Pressable,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
} from "react-native";

import {
    useLocalSearchParams,
    useRouter,
} from "expo-router";

import {
    Ionicons,
} from "@expo/vector-icons";

import {
    sendMessage,
    deleteMessage,
    markChatAsSeen,
} from "@/src/services/chatService";

import { useAuth }
    from "@/src/context/AuthContext";

import {
    collection,
    query,
    where,
    onSnapshot,
    orderBy,
    doc,
    getDoc,
} from "firebase/firestore";

import { db }
    from "@/src/services/firebase";

export default function ChatScreen() {

    const { chatId } =
        useLocalSearchParams();

    const router =
        useRouter();

    const { user } =
        useAuth();

    const flatListRef =
        useRef<FlatList>(null);

    const [text, setText] =
        useState("");

    const [messages, setMessages] =
        useState<any[]>([]);

    const [chatUser, setChatUser] =
        useState<any>(null);

    const [loading, setLoading] =
        useState(true);

    /* 🔥 LOAD CHAT USER */

    useEffect(() => {

        loadChatUser();

    }, []);

    const loadChatUser =
        async () => {

            if (
                !user ||
                !chatId
            ) return;

            const chatDoc =
                await getDoc(
                    doc(
                        db,
                        "chats",
                        chatId as string
                    )
                );

            const chatData =
                chatDoc.data();

            if (!chatData)
                return;

            const otherUserId =
                chatData.participants.find(
                    (id: string) =>
                        id !== user.uid
                );

            if (!otherUserId)
                return;

            const userDoc =
                await getDoc(
                    doc(
                        db,
                        "users",
                        otherUserId
                    )
                );

            setChatUser({
                id: userDoc.id,
                ...userDoc.data(),
            });
        };

    /* 🔥 REALTIME MESSAGES */

    useEffect(() => {

        if (
            !chatId ||
            !user
        ) return;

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

        const unsubscribe =
            onSnapshot(
                q,
                async (
                    snapshot
                ) => {

                    const msgs =
                        snapshot.docs.map(
                            (
                                docSnap
                            ) => ({
                                id:
                                    docSnap.id,

                                ...docSnap.data(),
                            })
                        );

                    setMessages(
                        msgs
                    );

                    setLoading(
                        false
                    );

                    /* 👀 SEEN */
                    await markChatAsSeen(
                        chatId as string,
                        user.uid
                    );

                    /* 📍 AUTO SCROLL */
                    setTimeout(() => {

                        flatListRef.current?.scrollToEnd({
                            animated: true,
                        });

                    }, 120);
                }
            );

        return unsubscribe;

    }, [chatId, user]);

    /* 📤 SEND */

    const handleSend =
        async () => {

            if (
                !text.trim() ||
                !user
            ) {
                return;
            }

            const message =
                text.trim();

            setText("");

            try {

                await sendMessage(
                    chatId as string,
                    user.uid,
                    message
                );

            } catch (error) {

                console.log(
                    error
                );
            }
        };

    /* ❌ DELETE */

    const handleDelete =
        async (
            messageId: string
        ) => {

            Alert.alert(
                "Delete Message",
                "Unsend this message?",
                [
                    {
                        text: "Cancel",
                        style: "cancel",
                    },

                    {
                        text: "Delete",

                        style:
                            "destructive",

                        onPress:
                            async () => {

                                await deleteMessage(
                                    messageId
                                );
                            },
                    },
                ]
            );
        };

    /* ⏳ LOADING */

    if (loading) {

        return (

            <View
                style={{
                    flex: 1,
                    backgroundColor:
                        "#000",

                    justifyContent:
                        "center",

                    alignItems:
                        "center",
                }}
            >

                <ActivityIndicator
                    size="large"
                    color="#00d4ff"
                />

            </View>
        );
    }

    return (

        <KeyboardAvoidingView
            behavior={
                Platform.OS ===
                    "ios"
                    ? "padding"
                    : undefined
            }
            keyboardVerticalOffset={
                90
            }
            style={{
                flex: 1,
                backgroundColor:
                    "#000",
            }}
        >

            {/* 🔝 HEADER */}

            <View
                style={{
                    flexDirection:
                        "row",

                    alignItems:
                        "center",

                    paddingHorizontal:
                        18,

                    paddingTop: 58,

                    paddingBottom:
                        16,

                    borderBottomWidth:
                        1,

                    borderBottomColor:
                        "#111",

                    backgroundColor:
                        "#050505",
                }}
            >

                {/* BACK */}

                <Pressable
                    onPress={() =>
                        router.back()
                    }
                    style={{
                        marginRight:
                            14,
                    }}
                >

                    <Ionicons
                        name="chevron-back"
                        size={28}
                        color="white"
                    />

                </Pressable>

                {/* USER */}

                <Pressable
                    onPress={() => {

                        if (
                            !chatUser?.id
                        ) {
                            return;
                        }

                        router.push({
                            pathname:
                                "/profile/[userId]",

                            params: {
                                userId:
                                    chatUser.id,
                            },
                        });
                    }}
                    style={{
                        flexDirection:
                            "row",

                        alignItems:
                            "center",
                    }}
                >

                    <Image
                        source={{
                            uri:
                                chatUser?.profileImage ||
                                "https://picsum.photos/200",
                        }}
                        style={{
                            width: 50,
                            height: 50,

                            borderRadius:
                                25,

                            marginRight:
                                12,

                            borderWidth:
                                2,

                            borderColor:
                                "#00d4ff",
                        }}
                    />

                    <View>

                        <Text
                            style={{
                                color:
                                    "white",

                                fontSize:
                                    18,

                                fontWeight:
                                    "700",
                            }}
                        >
                            {chatUser?.name ||
                                "User"}
                        </Text>

                        <Text
                            style={{
                                color:
                                    "#00d4ff",

                                marginTop:
                                    2,
                            }}
                        >
                            @
                            {
                                chatUser?.username
                            }
                        </Text>

                    </View>

                </Pressable>

            </View>

            {/* 💬 MESSAGES */}

            <FlatList
                ref={flatListRef}
                data={messages}
                keyExtractor={(
                    item
                ) => item.id}
                showsVerticalScrollIndicator={
                    false
                }
                contentContainerStyle={{
                    padding:
                        16,

                    paddingBottom:
                        40,
                }}
                renderItem={({
                    item,
                    index,
                }) => {

                    const isMe =
                        item.senderId ===
                        user?.uid;

                    const previous =
                        messages[
                        index - 1
                        ];

                    const showAvatar =
                        !previous ||
                        previous.senderId !==
                        item.senderId;

                    return (

                        <View
                            style={{
                                marginBottom:
                                    14,

                                alignSelf:
                                    isMe
                                        ? "flex-end"
                                        : "flex-start",

                                maxWidth:
                                    "82%",
                            }}
                        >

                            {/* AVATAR */}

                            {!isMe &&
                                showAvatar && (

                                    <Image
                                        source={{
                                            uri:
                                                chatUser?.profileImage ||
                                                "https://picsum.photos/100",
                                        }}
                                        style={{
                                            width:
                                                32,

                                            height:
                                                32,

                                            borderRadius:
                                                16,

                                            marginBottom:
                                                6,
                                        }}
                                    />
                                )}

                            {/* BUBBLE */}

                            <Pressable
                                onLongPress={() => {

                                    if (
                                        isMe
                                    ) {

                                        handleDelete(
                                            item.id
                                        );
                                    }
                                }}
                                style={{
                                    backgroundColor:
                                        isMe
                                            ? "#00d4ff"
                                            : "#151515",

                                    paddingHorizontal:
                                        16,

                                    paddingVertical:
                                        12,

                                    borderRadius:
                                        22,

                                    borderBottomRightRadius:
                                        isMe
                                            ? 8
                                            : 22,

                                    borderBottomLeftRadius:
                                        isMe
                                            ? 22
                                            : 8,
                                }}
                            >

                                <Text
                                    style={{
                                        color:
                                            isMe
                                                ? "#000"
                                                : "white",

                                        fontSize:
                                            16,

                                        lineHeight:
                                            24,
                                    }}
                                >
                                    {
                                        item.text
                                    }
                                </Text>

                                {/* STATUS */}

                                <View
                                    style={{
                                        flexDirection:
                                            "row",

                                        justifyContent:
                                            "flex-end",

                                        marginTop:
                                            6,
                                    }}
                                >

                                    <Text
                                        style={{
                                            color:
                                                isMe
                                                    ? "#111"
                                                    : "#666",

                                            fontSize:
                                                11,

                                            fontWeight:
                                                "600",
                                        }}
                                    >
                                        {item.seen &&
                                            isMe
                                            ? "Seen"
                                            : "Sent"}
                                    </Text>

                                </View>

                            </Pressable>

                        </View>
                    );
                }}
            />

            {/* ✍️ INPUT */}

            <View
                style={{
                    flexDirection:
                        "row",

                    alignItems:
                        "center",

                    paddingHorizontal:
                        14,

                    paddingTop:
                        12,

                    paddingBottom:
                        Platform.OS ===
                            "ios"
                            ? 34
                            : 18,

                    borderTopWidth:
                        1,

                    borderTopColor:
                        "#111",

                    backgroundColor:
                        "#050505",
                }}
            >

                <TextInput
                    placeholder="Type a message..."
                    placeholderTextColor="#666"
                    value={text}
                    onChangeText={
                        setText
                    }
                    multiline
                    style={{
                        flex: 1,

                        backgroundColor:
                            "#111",

                        color:
                            "white",

                        paddingHorizontal:
                            18,

                        paddingVertical:
                            14,

                        borderRadius:
                            28,

                        fontSize:
                            16,

                        maxHeight:
                            120,

                        marginRight:
                            12,
                    }}
                />

                {/* SEND */}

                <Pressable
                    onPress={
                        handleSend
                    }
                    style={{
                        width: 54,
                        height: 54,

                        borderRadius:
                            27,

                        backgroundColor:
                            "#00d4ff",

                        justifyContent:
                            "center",

                        alignItems:
                            "center",
                    }}
                >

                    <Ionicons
                        name="send"
                        size={22}
                        color="#000"
                    />

                </Pressable>

            </View>

        </KeyboardAvoidingView>
    );
}