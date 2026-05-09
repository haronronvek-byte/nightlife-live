import { useEffect, useState } from "react";

import {
    View,
    Text,
    Image,
    Pressable,
    Alert,
    ScrollView,
    Linking,
    StyleSheet,
    ActivityIndicator,
} from "react-native";

import {
    useLocalSearchParams,
    useRouter,
} from "expo-router";

import {
    doc,
    getDoc,
    updateDoc,
    arrayRemove,
    collection,
    query,
    where,
    getDocs,
} from "firebase/firestore";

import { db } from "@/src/services/firebase";

import { getUserById } from "@/src/services/userService";

import { useAuth } from "@/src/context/AuthContext";

import { sendInteraction } from "@/src/services/interactionService";

export default function ProfileScreen() {

    const { userId } =
        useLocalSearchParams();

    const { user } =
        useAuth();

    const router =
        useRouter();

    const [profile, setProfile] =
        useState<any>(null);

    const [loading, setLoading] =
        useState(false);

    const [imageLoading, setImageLoading] =
        useState(true);

    const [isFriend, setIsFriend] =
        useState(false);

    const [chatId, setChatId] =
        useState<string | null>(null);

    useEffect(() => {

        loadUser();

    }, []);

    const loadUser =
        async () => {

            try {

                const data =
                    await getUserById(
                        userId as string
                    );

                setProfile(data);

                if (data?.id) {

                    checkFriendship(
                        data.id
                    );
                }

            } catch (error) {

                console.log(
                    "LOAD USER ERROR",
                    error
                );
            }
        };

    /* ❤️ CHECK FRIENDSHIP */

    const checkFriendship =
        async (
            targetUserId: string
        ) => {

            if (!user) return;

            try {

                const userDoc =
                    await getDoc(
                        doc(
                            db,
                            "users",
                            user.uid
                        )
                    );

                const data =
                    userDoc.data();

                const friends =
                    data?.friends || [];

                const alreadyFriend =
                    friends.includes(
                        targetUserId
                    );

                setIsFriend(
                    alreadyFriend
                );

                /* 🔥 existing chat */

                if (
                    alreadyFriend
                ) {

                    const q = query(
                        collection(
                            db,
                            "chats"
                        ),

                        where(
                            "participants",
                            "array-contains",
                            user.uid
                        )
                    );

                    const snapshot =
                        await getDocs(q);

                    const existing =
                        snapshot.docs.find(
                            (docSnap) => {

                                const chat =
                                    docSnap.data();

                                return (
                                    chat.participants.includes(
                                        user.uid
                                    ) &&
                                    chat.participants.includes(
                                        targetUserId
                                    )
                                );
                            }
                        );

                    if (existing) {

                        setChatId(
                            existing.id
                        );
                    }
                }

            } catch (error) {

                console.log(
                    "FRIEND CHECK ERROR",
                    error
                );
            }
        };

    /* ❌ REMOVE FRIEND */

    const removeFriend =
        async () => {

            if (
                !user ||
                !profile
            ) return;

            try {

                await updateDoc(
                    doc(
                        db,
                        "users",
                        user.uid
                    ),
                    {
                        friends:
                            arrayRemove(
                                profile.id
                            ),
                    }
                );

                await updateDoc(
                    doc(
                        db,
                        "users",
                        profile.id
                    ),
                    {
                        friends:
                            arrayRemove(
                                user.uid
                            ),
                    }
                );

                setIsFriend(
                    false
                );

                Alert.alert(
                    "Removed",
                    `You removed @${profile.username}`
                );

            } catch (error) {

                console.log(
                    error
                );

                Alert.alert(
                    "Error",
                    "Failed to remove friend"
                );
            }
        };

    /* 🔥 INTERACTION */

    const handleAction =
        async (
            type:
                | "hi"
                | "shots"
                | "friend"
        ) => {

            if (
                !user ||
                !profile ||
                loading
            ) return;

            try {

                setLoading(
                    true
                );

                const result =
                    await sendInteraction(
                        user.uid,
                        profile.id,
                        "search",
                        type
                    );

                /* ❤️ MATCH */

                if (
                    result.match &&
                    typeof result.chatId ===
                    "string"
                ) {

                    setIsFriend(
                        true
                    );

                    setChatId(
                        result.chatId
                    );

                    Alert.alert(
                        "🔥 Match!",
                        `You matched with @${profile.username}`,
                        [
                            {
                                text:
                                    "Open Chat",

                                onPress:
                                    () => {

                                        router.push(
                                            `/chat/${result.chatId}`
                                        );
                                    },
                            },

                            {
                                text:
                                    "Later",

                                style:
                                    "cancel",
                            },
                        ]
                    );

                } else {

                    Alert.alert(
                        "Sent",
                        `${type} sent to @${profile.username}`
                    );
                }

            } catch (error) {

                console.log(
                    error
                );

                Alert.alert(
                    "Error",
                    "Something went wrong"
                );

            } finally {

                setLoading(
                    false
                );
            }
        };

    /* 📸 OPEN INSTAGRAM */

    const openInstagram =
        async () => {

            try {

                let value =
                    profile.instagram
                        .trim();

                value =
                    value
                        .replace("@", "")
                        .replace(
                            "https://instagram.com/",
                            ""
                        )
                        .replace(
                            "https://www.instagram.com/",
                            ""
                        )
                        .replaceAll("/", "");

                const url =
                    `https://instagram.com/${value}`;

                await Linking.openURL(
                    url
                );

            } catch (error) {

                Alert.alert(
                    "Error",
                    "Could not open Instagram"
                );
            }
        };

    if (!profile) {

        return (

            <View
                style={
                    styles.loadingContainer
                }
            >

                <ActivityIndicator
                    color="#00d4ff"
                    size="large"
                />

                <Text
                    style={
                        styles.loadingText
                    }
                >
                    Loading profile...
                </Text>

            </View>
        );
    }

    return (

        <ScrollView
            style={
                styles.container
            }
            contentContainerStyle={{
                paddingBottom: 140,
            }}
            showsVerticalScrollIndicator={
                false
            }
        >

            {/* 👤 HERO IMAGE */}

            <View>

                <Image
                    source={{
                        uri:
                            profile.profileImage &&
                                profile.profileImage.startsWith("http")
                                ? profile.profileImage
                                : "https://picsum.photos/400",
                    }}
                    style={
                        styles.heroImage
                    }
                    onLoadEnd={() =>
                        setImageLoading(
                            false
                        )
                    }
                />

                {imageLoading && (

                    <View
                        style={
                            styles.imageLoader
                        }
                    >

                        <ActivityIndicator
                            size="large"
                            color="#00d4ff"
                        />

                    </View>
                )}

            </View>

            {/* 🔥 PROFILE CONTENT */}

            <View
                style={
                    styles.content
                }
            >

                {/* 🧾 HEADER */}

                <View
                    style={
                        styles.headerRow
                    }
                >

                    <View
                        style={{
                            flex: 1,
                        }}
                    >

                        <Text
                            style={
                                styles.name
                            }
                        >
                            {profile.name ||
                                "No name"}
                        </Text>

                        <Text
                            style={
                                styles.username
                            }
                        >
                            @
                            {
                                profile.username
                            }
                        </Text>

                    </View>

                    {/* ✏️ EDIT */}

                    {user?.uid ===
                        profile.id && (

                            <Pressable
                                onPress={() =>
                                    router.push(
                                        "/profile/edit"
                                    )
                                }
                                style={
                                    styles.editButton
                                }
                            >

                                <Text
                                    style={
                                        styles.editButtonText
                                    }
                                >
                                    Edit
                                </Text>

                            </Pressable>
                        )}

                </View>

                {/* 🔥 QUICK STATS */}

                <View
                    style={
                        styles.statsRow
                    }
                >

                    {profile.age && (

                        <View
                            style={
                                styles.statCard
                            }
                        >

                            <Text
                                style={
                                    styles.statEmoji
                                }
                            >
                                🎂
                            </Text>

                            <Text
                                style={
                                    styles.statValue
                                }
                            >
                                {profile.age}
                            </Text>

                            <Text
                                style={
                                    styles.statLabel
                                }
                            >
                                Age
                            </Text>

                        </View>
                    )}

                    <View
                        style={
                            styles.statCard
                        }
                    >

                        <Text
                            style={
                                styles.statEmoji
                            }
                        >
                            ❤️
                        </Text>

                        <Text
                            style={
                                styles.statValue
                            }
                        >
                            {
                                profile.friends?.length || 0
                            }
                        </Text>

                        <Text
                            style={
                                styles.statLabel
                            }
                        >
                            Friends
                        </Text>

                    </View>

                    <View
                        style={
                            styles.statCard
                        }
                    >

                        <Text
                            style={
                                styles.statEmoji
                            }
                        >
                            🌃
                        </Text>

                        <Text
                            style={
                                styles.statValue
                            }
                        >
                            {
                                profile.interests
                                    ? profile.interests.split(",").length
                                    : 0
                            }
                        </Text>

                        <Text
                            style={
                                styles.statLabel
                            }
                        >
                            Interests
                        </Text>

                    </View>

                </View>

                {/* 📝 BIO */}

                {profile.bio && (

                    <View
                        style={
                            styles.section
                        }
                    >

                        <Text
                            style={
                                styles.sectionTitle
                            }
                        >
                            About
                        </Text>

                        <Text
                            style={
                                styles.bioText
                            }
                        >
                            {
                                profile.bio
                            }
                        </Text>

                    </View>
                )}

                {/* 🎵 INTERESTS */}

                {profile.interests && (

                    <View
                        style={
                            styles.section
                        }
                    >

                        <Text
                            style={
                                styles.sectionTitle
                            }
                        >
                            Nightlife Interests
                        </Text>

                        <View
                            style={
                                styles.interestsContainer
                            }
                        >

                            {profile.interests
                                .split(",")
                                .map(
                                    (
                                        item: string,
                                        index: number
                                    ) => (

                                        <View
                                            key={
                                                index
                                            }
                                            style={
                                                styles.interestChip
                                            }
                                        >

                                            <Text
                                                style={
                                                    styles.interestText
                                                }
                                            >
                                                {item.trim()}
                                            </Text>

                                        </View>
                                    )
                                )}

                        </View>

                    </View>
                )}

                {/* 📸 INSTAGRAM */}

                {profile.instagram && (

                    <Pressable
                        onPress={
                            openInstagram
                        }
                        style={
                            styles.instagramCard
                        }
                    >

                        <Text
                            style={
                                styles.instagramText
                            }
                        >
                            📸 Open Instagram
                        </Text>

                    </Pressable>
                )}

                {/* ❤️ ACTIONS */}

                {user?.uid !==
                    profile.id && (

                        isFriend ? (

                            <View
                                style={
                                    styles.actionsRow
                                }
                            >

                                {/* 💬 MESSAGE */}

                                <Pressable
                                    onPress={() => {

                                        if (
                                            chatId
                                        ) {

                                            router.push(
                                                `/chat/${chatId}`
                                            );
                                        }
                                    }}
                                    style={
                                        styles.messageButton
                                    }
                                >

                                    <Text
                                        style={
                                            styles.actionText
                                        }
                                    >
                                        💬 Message
                                    </Text>

                                </Pressable>

                                {/* ❌ REMOVE */}

                                <Pressable
                                    onPress={
                                        removeFriend
                                    }
                                    style={
                                        styles.removeButton
                                    }
                                >

                                    <Text
                                        style={
                                            styles.actionText
                                        }
                                    >
                                        ❌ Remove
                                    </Text>

                                </Pressable>

                            </View>

                        ) : (

                            <View
                                style={
                                    styles.actionsRow
                                }
                            >

                                {/* 👋 HI */}

                                <Pressable
                                    disabled={
                                        loading
                                    }
                                    onPress={() =>
                                        handleAction(
                                            "hi"
                                        )
                                    }
                                    style={[
                                        styles.hiButton,
                                        {
                                            opacity:
                                                loading
                                                    ? 0.5
                                                    : 1,
                                        },
                                    ]}
                                >

                                    <Text
                                        style={
                                            styles.darkActionText
                                        }
                                    >
                                        👋 Hi
                                    </Text>

                                </Pressable>

                                {/* 🥃 SHOTS */}

                                <Pressable
                                    disabled={
                                        loading
                                    }
                                    onPress={() =>
                                        handleAction(
                                            "shots"
                                        )
                                    }
                                    style={[
                                        styles.shotsButton,
                                        {
                                            opacity:
                                                loading
                                                    ? 0.5
                                                    : 1,
                                        },
                                    ]}
                                >

                                    <Text
                                        style={
                                            styles.actionText
                                        }
                                    >
                                        🥃 Shots
                                    </Text>

                                </Pressable>

                                {/* ❤️ FRIEND */}

                                <Pressable
                                    disabled={
                                        loading
                                    }
                                    onPress={() =>
                                        handleAction(
                                            "friend"
                                        )
                                    }
                                    style={[
                                        styles.friendButton,
                                        {
                                            opacity:
                                                loading
                                                    ? 0.5
                                                    : 1,
                                        },
                                    ]}
                                >

                                    <Text
                                        style={
                                            styles.actionText
                                        }
                                    >
                                        ❤️ Friend
                                    </Text>

                                </Pressable>

                            </View>
                        )
                    )}

            </View>

        </ScrollView>
    );
}

const styles = StyleSheet.create({

    container: {

        flex: 1,

        backgroundColor:
            "#000",
    },

    loadingContainer: {

        flex: 1,

        justifyContent:
            "center",

        alignItems:
            "center",

        backgroundColor:
            "#000",
    },

    loadingText: {

        color: "white",

        marginTop: 16,
    },

    heroImage: {

        width: "100%",

        height: 420,

        backgroundColor:
            "#111",
    },

    imageLoader: {

        position:
            "absolute",

        width: "100%",

        height: 420,

        justifyContent:
            "center",

        alignItems:
            "center",

        backgroundColor:
            "#111",
    },

    content: {

        marginTop: -30,

        backgroundColor:
            "#000",

        borderTopLeftRadius: 30,

        borderTopRightRadius: 30,

        padding: 22,
    },

    headerRow: {

        flexDirection:
            "row",

        justifyContent:
            "space-between",

        alignItems:
            "center",
    },

    name: {

        color: "white",

        fontSize: 34,

        fontWeight: "700",
    },

    username: {

        color: "#888",

        fontSize: 17,

        marginTop: 5,
    },

    editButton: {

        backgroundColor:
            "#111",

        paddingVertical: 10,

        paddingHorizontal: 16,

        borderRadius: 14,
    },

    editButtonText: {

        color: "#00d4ff",

        fontWeight: "700",
    },

    statsRow: {

        flexDirection:
            "row",

        gap: 12,

        marginTop: 28,
    },

    statCard: {

        flex: 1,

        backgroundColor:
            "#111",

        borderRadius: 22,

        padding: 18,

        alignItems:
            "center",
    },

    statEmoji: {

        fontSize: 24,

        marginBottom: 8,
    },

    statValue: {

        color: "white",

        fontSize: 22,

        fontWeight: "700",
    },

    statLabel: {

        color: "#777",

        marginTop: 4,
    },

    section: {

        marginTop: 32,
    },

    sectionTitle: {

        color: "white",

        fontSize: 22,

        fontWeight: "700",

        marginBottom: 14,
    },

    bioText: {

        color: "#bbb",

        fontSize: 16,

        lineHeight: 28,
    },

    interestsContainer: {

        flexDirection:
            "row",

        flexWrap:
            "wrap",

        gap: 10,
    },

    interestChip: {

        backgroundColor:
            "#111",

        paddingVertical: 10,

        paddingHorizontal: 16,

        borderRadius: 999,
    },

    interestText: {

        color: "#00d4ff",

        fontWeight: "600",
    },

    instagramCard: {

        backgroundColor:
            "#111",

        marginTop: 30,

        padding: 20,

        borderRadius: 20,
    },

    instagramText: {

        color: "#ff4fd8",

        fontWeight: "700",

        fontSize: 16,
    },

    actionsRow: {

        flexDirection:
            "row",

        flexWrap:
            "wrap",

        gap: 12,

        marginTop: 40,
    },

    hiButton: {

        backgroundColor:
            "#00ffcc",

        paddingVertical: 16,

        paddingHorizontal: 22,

        borderRadius: 18,
    },

    shotsButton: {

        backgroundColor:
            "#ff00cc",

        paddingVertical: 16,

        paddingHorizontal: 22,

        borderRadius: 18,
    },

    friendButton: {

        backgroundColor:
            "#007AFF",

        paddingVertical: 16,

        paddingHorizontal: 22,

        borderRadius: 18,
    },

    messageButton: {

        backgroundColor:
            "#007AFF",

        paddingVertical: 16,

        paddingHorizontal: 22,

        borderRadius: 18,
    },

    removeButton: {

        backgroundColor:
            "#ff3b30",

        paddingVertical: 16,

        paddingHorizontal: 22,

        borderRadius: 18,
    },

    actionText: {

        color: "white",

        fontWeight: "700",
    },

    darkActionText: {

        color: "#000",

        fontWeight: "700",
    },
});