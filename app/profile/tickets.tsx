import { useEffect, useState } from "react";

import {
    View,
    Text,
    FlatList,
    Image,
    Pressable,
    ScrollView,
} from "react-native";

import { useRouter } from "expo-router";

import { useAuth } from "@/src/context/AuthContext";

import {
    collection,
    query,
    where,
    onSnapshot,
    doc,
    getDoc,
    deleteDoc,
} from "firebase/firestore";

import { db } from "@/src/services/firebase";

type TicketItem = {
    id: string;
    event: any;
    venue: any;
};

export default function TicketsScreen() {

    const router = useRouter();

    const { user } = useAuth();

    const [tickets, setTickets] =
        useState<TicketItem[]>([]);

    const [loading, setLoading] =
        useState(true);

    /* 🎟️ LOAD USER EVENTS */
    useEffect(() => {

        if (!user) return;

        const q = query(
            collection(db, "event_attendees"),
            where("userId", "==", user.uid)
        );

        const unsubscribe = onSnapshot(
            q,
            async (snapshot) => {

                const data = await Promise.all(

                    snapshot.docs.map(async (docSnap) => {

                        const attendee =
                            docSnap.data();

                        // 🎉 EVENT
                        const eventDoc =
                            await getDoc(
                                doc(
                                    db,
                                    "events",
                                    attendee.eventId
                                )
                            );

                        const event =
                            eventDoc.data();

                        if (!event) return null;

                        // 🏙️ VENUE
                        const venueDoc =
                            await getDoc(
                                doc(
                                    db,
                                    "venues",
                                    event.venueId
                                )
                            );

                        const venue =
                            venueDoc.data();

                        return {
                            id: docSnap.id,
                            event: {
                                id: eventDoc.id,
                                ...event,
                            },
                            venue: venue
                                ? {
                                    id: venueDoc.id,
                                    ...venue,
                                }
                                : null,
                        };
                    })
                );

                setTickets(
                    data.filter(Boolean) as TicketItem[]
                );

                setLoading(false);
            }
        );

        return unsubscribe;

    }, [user]);

    /* ❌ LEAVE EVENT */
    const leaveEvent = async (
        ticketId: string
    ) => {

        await deleteDoc(
            doc(
                db,
                "event_attendees",
                ticketId
            )
        );
    };

    if (loading) {

        return (
            <View
                style={{
                    flex: 1,
                    backgroundColor: "#000",
                    justifyContent: "center",
                    alignItems: "center",
                }}
            >
                <Text
                    style={{
                        color: "white",
                    }}
                >
                    Loading tickets...
                </Text>
            </View>
        );
    }

    return (
        <ScrollView
            style={{
                flex: 1,
                backgroundColor: "#000",
            }}
            contentContainerStyle={{
                paddingTop: 60,
                paddingHorizontal: 20,
                paddingBottom: 120,
            }}
        >

            {/* 🎟️ TITLE */}
            <Text
                style={{
                    color: "white",
                    fontSize: 34,
                    fontWeight: "bold",
                    marginBottom: 25,
                }}
            >
                My Events
            </Text>

            <FlatList
                scrollEnabled={false}
                data={tickets}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (

                    <View
                        style={{
                            backgroundColor: "#111",
                            borderRadius: 22,
                            overflow: "hidden",
                            marginBottom: 20,
                        }}
                    >

                        {/* 🎉 EVENT IMAGE */}
                        <Image
                            source={{
                                uri:
                                    item.event.image ||
                                    "https://picsum.photos/900/600",
                            }}
                            style={{
                                width: "100%",
                                height: 220,
                            }}
                        />

                        <View
                            style={{
                                padding: 18,
                            }}
                        >

                            {/* 🎉 TITLE */}
                            <Text
                                style={{
                                    color: "white",
                                    fontSize: 24,
                                    fontWeight: "bold",
                                }}
                            >
                                {item.event.title}
                            </Text>

                            {/* 🏙️ VENUE */}
                            <Text
                                style={{
                                    color: "#00ffcc",
                                    marginTop: 6,
                                    fontSize: 16,
                                }}
                            >
                                {item.venue?.name}
                            </Text>

                            {/* 📅 DATE */}
                            {!!item.event.date && (
                                <Text
                                    style={{
                                        color: "#888",
                                        marginTop: 8,
                                    }}
                                >
                                    📅 {item.event.date}
                                </Text>
                            )}

                            {/* 💵 PRICE */}
                            {!!item.event.price && (
                                <Text
                                    style={{
                                        color: "#fff",
                                        marginTop: 6,
                                    }}
                                >
                                    🎟️ £{item.event.price}
                                </Text>
                            )}

                            {/* 📝 DESCRIPTION */}
                            {!!item.event.description && (
                                <Text
                                    style={{
                                        color: "#aaa",
                                        marginTop: 14,
                                        lineHeight: 22,
                                    }}
                                >
                                    {item.event.description}
                                </Text>
                            )}

                            {/* 🚀 ACTIONS */}
                            <View
                                style={{
                                    flexDirection: "row",
                                    gap: 10,
                                    marginTop: 20,
                                }}
                            >

                                {/* 📍 OPEN VENUE */}
                                <Pressable
                                    onPress={() => {

                                        router.push({
                                            pathname:
                                                "/venue/[venueId]",

                                            params: {
                                                venueId:
                                                    item.venue?.id,
                                            },
                                        });
                                    }}
                                    style={{
                                        flex: 1,
                                        backgroundColor:
                                            "#007AFF",

                                        paddingVertical: 15,

                                        borderRadius: 14,

                                        alignItems: "center",
                                    }}
                                >
                                    <Text
                                        style={{
                                            color: "white",
                                            fontWeight: "bold",
                                        }}
                                    >
                                        Open Venue
                                    </Text>
                                </Pressable>

                                {/* ❌ LEAVE */}
                                <Pressable
                                    onPress={() => {
                                        leaveEvent(
                                            item.id
                                        );
                                    }}
                                    style={{
                                        flex: 1,
                                        backgroundColor:
                                            "#1f1f1f",

                                        paddingVertical: 15,

                                        borderRadius: 14,

                                        alignItems: "center",
                                    }}
                                >
                                    <Text
                                        style={{
                                            color: "#ff5555",
                                            fontWeight: "bold",
                                        }}
                                    >
                                        Leave
                                    </Text>
                                </Pressable>

                            </View>

                        </View>

                    </View>
                )}
                ListEmptyComponent={() => (

                    <View
                        style={{
                            marginTop: 120,
                            alignItems: "center",
                        }}
                    >

                        <Text
                            style={{
                                color: "#777",
                                fontSize: 18,
                            }}
                        >
                            No events joined yet
                        </Text>

                    </View>
                )}
            />

        </ScrollView>
    );
}