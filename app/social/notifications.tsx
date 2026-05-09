import { useEffect, useState } from "react";

import {
    View,
    Text,
    FlatList,
    Pressable,
    Alert,
} from "react-native";

import { useRouter } from "expo-router";

import { useAuth } from "@/src/context/AuthContext";

import {
    subscribeToNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    clearNotifications,
} from "@/src/services/notificationService";

export default function NotificationsScreen() {

    const router = useRouter();

    const { user } = useAuth();

    const [notifications, setNotifications] =
        useState<any[]>([]);

    /* 🔥 LIVE NOTIFICATIONS */
    useEffect(() => {

        if (!user) return;

        const unsubscribe =
            subscribeToNotifications(
                user.uid,
                (data) => {

                    setNotifications(data);
                }
            );

        return unsubscribe;

    }, [user]);

    /* 👀 OPEN NOTIFICATION */
    const handleOpenNotification =
        async (item: any) => {

            // mark read
            if (!item.read) {

                await markNotificationAsRead(
                    item.id
                );
            }

            // 👤 profile
            if (
                item.type ===
                "friend_request"
            ) {

                router.push({
                    pathname:
                        "/profile/[userId]",

                    params: {
                        userId:
                            item.data?.fromUserId,
                    },
                });
            }

            // 💬 chat
            if (
                item.type ===
                "message"
            ) {

                router.push(
                    `/chat/${item.data?.chatId}`
                );
            }

            // 🎉 venue
            if (
                item.type ===
                "event"
            ) {

                router.push({
                    pathname:
                        "/venue/[venueId]",

                    params: {
                        venueId:
                            item.data?.venueId,
                    },
                });
            }
        };

    /* 🧹 CLEAR ALL */
    const handleClearAll = () => {

        if (!user) return;

        Alert.alert(
            "Clear Notifications",
            "Delete all notifications?",
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Clear",
                    style: "destructive",

                    onPress: async () => {

                        await clearNotifications(
                            user.uid
                        );
                    },
                },
            ]
        );
    };

    return (
        <View
            style={{
                flex: 1,
                backgroundColor: "#000",
                paddingTop: 60,
                paddingHorizontal: 20,
            }}
        >

            {/* 🔔 HEADER */}
            <View
                style={{
                    flexDirection: "row",
                    justifyContent:
                        "space-between",

                    alignItems: "center",

                    marginBottom: 25,
                }}
            >

                <Text
                    style={{
                        color: "white",
                        fontSize: 32,
                        fontWeight: "bold",
                    }}
                >
                    Notifications
                </Text>

                {notifications.length > 0 && (

                    <Pressable
                        onPress={
                            handleClearAll
                        }
                    >
                        <Text
                            style={{
                                color: "#ff3b30",
                                fontWeight:
                                    "bold",
                            }}
                        >
                            Clear
                        </Text>
                    </Pressable>
                )}

            </View>

            {/* 🔥 MARK ALL READ */}
            {notifications.some(
                (n) => !n.read
            ) && (

                    <Pressable
                        onPress={async () => {

                            if (!user) return;

                            await markAllNotificationsAsRead(
                                user.uid
                            );
                        }}
                        style={{
                            backgroundColor:
                                "#111",

                            padding: 14,

                            borderRadius: 14,

                            marginBottom: 18,

                            alignItems: "center",
                        }}
                    >

                        <Text
                            style={{
                                color: "#00ffcc",
                                fontWeight:
                                    "bold",
                            }}
                        >
                            Mark all as read
                        </Text>

                    </Pressable>
                )}

            {/* 🔔 LIST */}
            <FlatList
                data={notifications}
                keyExtractor={(item) =>
                    item.id
                }
                renderItem={({ item }) => (

                    <Pressable
                        onPress={() =>
                            handleOpenNotification(
                                item
                            )
                        }
                        style={{
                            backgroundColor:
                                item.read
                                    ? "#111"
                                    : "#1b263b",

                            padding: 18,

                            borderRadius: 16,

                            marginBottom: 12,

                            borderWidth:
                                item.read
                                    ? 0
                                    : 1,

                            borderColor:
                                "#007AFF",
                        }}
                    >

                        {/* 🔴 unread */}
                        {!item.read && (

                            <View
                                style={{
                                    width: 10,
                                    height: 10,
                                    borderRadius: 5,
                                    backgroundColor:
                                        "#00ffcc",

                                    position:
                                        "absolute",

                                    top: 14,

                                    right: 14,
                                }}
                            />
                        )}

                        {/* 🏷️ TITLE */}
                        <Text
                            style={{
                                color: "white",

                                fontSize: 16,

                                fontWeight:
                                    "bold",
                            }}
                        >
                            {item.title}
                        </Text>

                        {/* 📝 BODY */}
                        <Text
                            style={{
                                color: "#aaa",

                                marginTop: 5,

                                lineHeight: 20,
                            }}
                        >
                            {item.body}
                        </Text>

                        {/* ⏰ TIME */}
                        <Text
                            style={{
                                color: "#666",

                                marginTop: 10,

                                fontSize: 12,
                            }}
                        >
                            {item.createdAt?.seconds
                                ? new Date(
                                    item.createdAt.seconds *
                                    1000
                                ).toLocaleString()
                                : "Just now"}
                        </Text>

                    </Pressable>
                )}
                ListEmptyComponent={() => (

                    <View
                        style={{
                            marginTop: 100,

                            alignItems:
                                "center",
                        }}
                    >

                        <Text
                            style={{
                                color: "#666",

                                fontSize: 18,
                            }}
                        >
                            No notifications yet
                        </Text>

                    </View>
                )}
            />

        </View>
    );
}