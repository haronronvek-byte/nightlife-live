import { Tabs } from "expo-router";
import { useEffect, useState } from "react";
import { BlurView } from "expo-blur";

import {
    collection,
    query,
    where,
    onSnapshot,
} from "firebase/firestore";

import { db } from "@/src/services/firebase";

import {
    Home,
    Map,
    Sparkles,
    Search,
    User,
} from "lucide-react-native";

import AuthGate from "@/src/components/AuthGate";
import { useAuth } from "@/src/context/AuthContext";

export default function TabLayout() {

    const { user } = useAuth();

    const [requestCount, setRequestCount] =
        useState<number>(0);

    const [messageCount, setMessageCount] =
        useState<number>(0);

    /* ❤️ FRIEND REQUESTS */
    useEffect(() => {

        if (!user) return;

        const q = query(
            collection(db, "interactions"),
            where("toUserId", "==", user.uid),
            where("status", "==", "pending"),
            where("type", "==", "friend")
        );

        const unsubscribe = onSnapshot(
            q,
            (snapshot) => {
                setRequestCount(snapshot.size);
            }
        );

        return unsubscribe;

    }, [user]);

    /* 💬 UNREAD CHATS */
    useEffect(() => {

        if (!user) return;

        const q = query(
            collection(db, "messages"),
            where("seen", "==", false)
        );

        const unsubscribe = onSnapshot(
            q,
            (snapshot) => {

                const unread =
                    snapshot.docs.filter((docSnap) => {

                        const data = docSnap.data();

                        return (
                            data.senderId !== user.uid
                        );
                    });

                setMessageCount(unread.length);
            }
        );

        return unsubscribe;

    }, [user]);

    const totalNotifications =
        requestCount + messageCount;

    return (
        <AuthGate>

            <Tabs
                screenOptions={{
                    headerShown: false,

                    tabBarActiveTintColor:
                        "#00d4ff",

                    tabBarInactiveTintColor:
                        "#888",

                    /* ✨ GLASS BACKGROUND */
                    tabBarBackground: () => (
                        <BlurView
                            intensity={80}
                            tint="dark"
                            style={{
                                flex: 1,
                                borderRadius: 28,
                                overflow: "hidden",
                            }}
                        />
                    ),

                    tabBarStyle: {
                        position: "absolute",

                        left: 20,
                        right: 20,
                        bottom: 22,

                        height: 78,

                        borderRadius: 28,

                        borderTopWidth: 0,

                        paddingTop: 10,
                        paddingBottom: 10,

                        elevation: 0,

                        overflow: "hidden",
                    },

                    tabBarLabelStyle: {
                        fontSize: 12,
                        fontWeight: "600",
                    },

                    tabBarItemStyle: {
                        paddingTop: 4,
                    },
                }}
            >

                {/* 🏠 HOME */}
                <Tabs.Screen
                    name="index"
                    options={{
                        title: "Home",

                        tabBarIcon: ({
                            color,
                            size,
                        }) => (
                            <Home
                                color={color}
                                size={size}
                            />
                        ),
                    }}
                />

                {/* 🗺️ MAP */}
                <Tabs.Screen
                    name="map"
                    options={{
                        title: "Map",

                        tabBarIcon: ({
                            color,
                            size,
                        }) => (
                            <Map
                                color={color}
                                size={size}
                            />
                        ),
                    }}
                />

                {/* 🔥 DISCOVER */}
                <Tabs.Screen
                    name="explore"
                    options={{
                        title: "Discover",

                        tabBarIcon: ({
                            color,
                            size,
                        }) => (
                            <Sparkles
                                color={color}
                                size={size}
                            />
                        ),
                    }}
                />

                {/* 💬 SOCIAL */}
                <Tabs.Screen
                    name="search"
                    options={{
                        title: "Social",

                        tabBarBadge:
                            totalNotifications > 0
                                ? totalNotifications
                                : undefined,

                        tabBarBadgeStyle: {
                            backgroundColor:
                                "#ff0055",

                            color: "white",
                        },

                        tabBarIcon: ({
                            color,
                            size,
                        }) => (
                            <Search
                                color={color}
                                size={size}
                            />
                        ),
                    }}
                />

                {/* 👤 PROFILE */}
                <Tabs.Screen
                    name="me"
                    options={{
                        title: "Profile",

                        tabBarIcon: ({
                            color,
                            size,
                        }) => (
                            <User
                                color={color}
                                size={size}
                            />
                        ),
                    }}
                />

            </Tabs>

        </AuthGate>
    );
}