import { useEffect, useState } from "react";

import {
    View,
    TextInput,
    FlatList,
    Text,
    Pressable,
    Image,
    ScrollView,
} from "react-native";

import { useRouter } from "expo-router";

import {
    Bell,
    Users,
    MessageCircle,
    Search,
} from "lucide-react-native";

import { searchUsers, getUserById } from "@/src/services/userService";

import { useAuth } from "@/src/context/AuthContext";

import {
    collection,
    query,
    where,
    onSnapshot,
    doc,
    getDoc,
} from "firebase/firestore";

import {
    subscribeToChats,
} from "@/src/services/chatService";

import { db } from "@/src/services/firebase";

export default function SearchScreen() {

    const router = useRouter();

    const { user } = useAuth();

    const [queryText, setQueryText] = useState("");

    const [results, setResults] = useState<any[]>([]);

    const [friends, setFriends] = useState<any[]>([]);

    const [requests, setRequests] = useState<any[]>([]);

    const [chats, setChats] = useState<any[]>([]);

    /* 🔥 LOAD FRIENDS */
    useEffect(() => {

        if (!user) return;

        loadFriends();

    }, [user]);

    const loadFriends = async () => {

        if (!user) return;

        const userDoc = await getDoc(
            doc(db, "users", user.uid)
        );

        const data = userDoc.data();

        const friendIds = data?.friends || [];

        const loadedFriends = [];

        for (const id of friendIds) {

            const friend = await getUserById(id);

            if (friend) {
                loadedFriends.push(friend);
            }
        }

        setFriends(loadedFriends);
    };

    /* ❤️ LIVE REQUESTS */
    useEffect(() => {

        if (!user) return;

        const q = query(
            collection(db, "interactions"),
            where("toUserId", "==", user.uid),
            where("status", "==", "pending")
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {

            const data = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));

            setRequests(data);
        });

        return unsubscribe;

    }, [user]);

    /* 💬 LIVE CHATS */
    useEffect(() => {

        if (!user) return;

        const unsubscribe = subscribeToChats(
            user.uid,
            (data) => {

                setChats(data);
            }
        );

        return unsubscribe;

    }, [user]);

    /* 🔍 SEARCH */
    const handleSearch = async (text: string) => {

        setQueryText(text);

        if (text.length < 2) {
            setResults([]);
            return;
        }

        const users = await searchUsers(text);

        const clean = users.filter(
            (u) => u.username
        );

        setResults(clean);
    };

    return (
        <ScrollView
            style={{
                flex: 1,
                backgroundColor: "#000",
            }}
            contentContainerStyle={{
                padding: 20,
                paddingTop: 60,
                paddingBottom: 160,
            }}
            showsVerticalScrollIndicator={false}
        >

            {/* 🏷️ TITLE */}
            <Text
                style={{
                    color: "white",
                    fontSize: 40,
                    fontWeight: "bold",
                    marginBottom: 25,
                }}
            >
                Social
            </Text>

            {/* 🔔 NOTIFICATIONS */}
            <Pressable
                onPress={() =>
                    router.push("/social/notifications")
                }
                style={{
                    backgroundColor: "#111",
                    padding: 20,
                    borderRadius: 24,
                    marginBottom: 22,

                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                }}
            >

                <View>

                    <Text
                        style={{
                            color: "white",
                            fontSize: 20,
                            fontWeight: "bold",
                        }}
                    >
                        Notifications
                    </Text>

                    <Text
                        style={{
                            color: "#777",
                            marginTop: 6,
                        }}
                    >
                        Requests and activity
                    </Text>

                </View>

                <View
                    style={{
                        width: 54,
                        height: 54,
                        borderRadius: 27,
                        backgroundColor: "#1f1f1f",

                        justifyContent: "center",
                        alignItems: "center",
                    }}
                >

                    <Bell
                        color="#00d4ff"
                        size={24}
                    />

                </View>

            </Pressable>

            {/* 🔍 SEARCH */}
            <View
                style={{
                    flexDirection: "row",
                    alignItems: "center",

                    backgroundColor: "#111",

                    borderRadius: 18,

                    paddingHorizontal: 16,

                    marginBottom: 28,
                }}
            >

                <Search
                    color="#777"
                    size={18}
                />

                <TextInput
                    placeholder="Search username..."
                    placeholderTextColor="#777"
                    value={queryText}
                    onChangeText={handleSearch}
                    style={{
                        flex: 1,
                        color: "white",
                        padding: 16,
                        marginLeft: 8,
                        fontSize: 15,
                    }}
                />

            </View>

            {/* ❤️ REQUESTS */}
            {requests.length > 0 && (
                <>

                    <Text
                        style={{
                            color: "white",
                            fontSize: 22,
                            marginBottom: 14,
                            fontWeight: "bold",
                        }}
                    >
                        Requests
                    </Text>

                    <FlatList
                        horizontal
                        data={requests}
                        keyExtractor={(item) => item.id}
                        showsHorizontalScrollIndicator={false}
                        renderItem={({ item }) => (

                            <Pressable
                                onPress={() => {
                                    router.push({
                                        pathname: "/profile/[userId]",
                                        params: {
                                            userId: item.fromUserId,
                                        },
                                    });
                                }}
                                style={{
                                    marginRight: 16,
                                    alignItems: "center",
                                }}
                            >

                                <View
                                    style={{
                                        width: 74,
                                        height: 74,
                                        borderRadius: 37,

                                        backgroundColor: "#111",

                                        justifyContent: "center",
                                        alignItems: "center",

                                        marginBottom: 8,
                                    }}
                                >

                                    <Users
                                        color="#ff3366"
                                        size={28}
                                    />

                                </View>

                                <Text
                                    style={{
                                        color: "white",
                                        fontSize: 12,
                                    }}
                                >
                                    Request
                                </Text>

                            </Pressable>
                        )}
                    />

                </>
            )}

            {/* 👥 FRIENDS */}
            {friends.length > 0 && (
                <>

                    <Text
                        style={{
                            color: "white",
                            fontSize: 22,
                            marginTop: 28,
                            marginBottom: 14,
                            fontWeight: "bold",
                        }}
                    >
                        Friends
                    </Text>

                    <FlatList
                        horizontal
                        data={friends}
                        keyExtractor={(item) => item.id}
                        showsHorizontalScrollIndicator={false}
                        renderItem={({ item }) => (

                            <Pressable
                                onPress={() => {
                                    router.push({
                                        pathname: "/profile/[userId]",
                                        params: {
                                            userId: item.id,
                                        },
                                    });
                                }}
                                style={{
                                    marginRight: 16,
                                    alignItems: "center",
                                }}
                            >

                                <Image
                                    source={{
                                        uri:
                                            item.profileImage ||
                                            "https://picsum.photos/100",
                                    }}
                                    style={{
                                        width: 74,
                                        height: 74,
                                        borderRadius: 37,
                                        marginBottom: 8,

                                        borderWidth: 2,
                                        borderColor: "#222",
                                    }}
                                />

                                <Text
                                    style={{
                                        color: "white",
                                        fontSize: 12,
                                    }}
                                >
                                    @{item.username}
                                </Text>

                            </Pressable>
                        )}
                    />

                </>
            )}

            {/* 💬 CHATS */}
            {chats.length > 0 && (
                <>

                    <Text
                        style={{
                            color: "white",
                            fontSize: 22,
                            marginTop: 30,
                            marginBottom: 14,
                            fontWeight: "bold",
                        }}
                    >
                        Chats
                    </Text>

                    <FlatList
                        scrollEnabled={false}
                        data={chats}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (

                            <Pressable
                                onPress={() => {
                                    router.push(`/chat/${item.id}`);
                                }}
                                style={{
                                    flexDirection: "row",
                                    alignItems: "center",

                                    backgroundColor: "#111",

                                    padding: 16,

                                    borderRadius: 22,

                                    marginBottom: 12,
                                }}
                            >

                                {/* 👤 IMAGE */}
                                <Image
                                    source={{
                                        uri:
                                            item.otherUser?.profileImage ||
                                            "https://picsum.photos/100",
                                    }}
                                    style={{
                                        width: 58,
                                        height: 58,
                                        borderRadius: 29,
                                        marginRight: 14,
                                    }}
                                />

                                {/* 💬 DETAILS */}
                                <View style={{ flex: 1 }}>

                                    <Text
                                        style={{
                                            color: "white",
                                            fontSize: 16,
                                            fontWeight: "bold",
                                        }}
                                    >
                                        @{item.otherUser?.username || "User"}
                                    </Text>

                                    <Text
                                        numberOfLines={1}
                                        style={{
                                            color:
                                                item.unreadCount > 0
                                                    ? "white"
                                                    : "#777",

                                            marginTop: 5,

                                            fontWeight:
                                                item.unreadCount > 0
                                                    ? "bold"
                                                    : "normal",
                                        }}
                                    >
                                        {item.lastMessage || "Start chatting"}
                                    </Text>

                                </View>

                                {/* 🔴 BADGE */}
                                {item.unreadCount > 0 && (

                                    <View
                                        style={{
                                            backgroundColor: "#ff0055",

                                            minWidth: 26,
                                            height: 26,

                                            borderRadius: 13,

                                            justifyContent: "center",
                                            alignItems: "center",

                                            paddingHorizontal: 7,
                                        }}
                                    >

                                        <Text
                                            style={{
                                                color: "white",
                                                fontWeight: "bold",
                                                fontSize: 12,
                                            }}
                                        >
                                            {item.unreadCount}
                                        </Text>

                                    </View>
                                )}

                            </Pressable>
                        )}
                    />

                </>
            )}

            {/* 🔍 SEARCH RESULTS */}
            {results.length > 0 && (
                <>

                    <Text
                        style={{
                            color: "white",
                            fontSize: 22,
                            marginTop: 30,
                            marginBottom: 14,
                            fontWeight: "bold",
                        }}
                    >
                        Results
                    </Text>

                    <FlatList
                        scrollEnabled={false}
                        data={results}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (

                            <Pressable
                                onPress={() => {
                                    router.push({
                                        pathname: "/profile/[userId]",
                                        params: {
                                            userId: item.id,
                                        },
                                    });
                                }}
                                style={{
                                    flexDirection: "row",
                                    alignItems: "center",

                                    backgroundColor: "#111",

                                    padding: 16,

                                    borderRadius: 22,

                                    marginBottom: 12,
                                }}
                            >

                                <Image
                                    source={{
                                        uri:
                                            item.profileImage ||
                                            "https://picsum.photos/100",
                                    }}
                                    style={{
                                        width: 52,
                                        height: 52,
                                        borderRadius: 26,
                                        marginRight: 14,
                                    }}
                                />

                                <View>

                                    <Text
                                        style={{
                                            color: "white",
                                            fontSize: 16,
                                            fontWeight: "600",
                                        }}
                                    >
                                        @{item.username}
                                    </Text>

                                    <Text
                                        style={{
                                            color: "#777",
                                            marginTop: 4,
                                        }}
                                    >
                                        {item.name || "No name"}
                                    </Text>

                                </View>

                            </Pressable>
                        )}
                    />

                </>
            )}

        </ScrollView>
    );
}