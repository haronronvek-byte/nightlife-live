import {
    View,
    Text,
    FlatList,
    Pressable,
    Image,
    Alert,
    ActivityIndicator,
    RefreshControl,
} from "react-native";

import {
    useEffect,
    useState,
} from "react";

import { router } from "expo-router";

import {
    subscribeToEvents,
    deleteEvent,
    updateEvent,
} from "@/src/services/eventService";

export default function AdminEventsScreen() {

    const [events, setEvents] =
        useState<any[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [refreshing, setRefreshing] =
        useState(false);

    /* 🔥 LIVE EVENTS */

    useEffect(() => {

        const unsubscribe =
            subscribeToEvents(
                (data) => {

                    setEvents(data);

                    setLoading(false);

                    setRefreshing(false);
                }
            );

        return unsubscribe;

    }, []);

    /* 🔄 REFRESH */

    const handleRefresh =
        async () => {

            setRefreshing(true);

            setTimeout(() => {

                setRefreshing(false);

            }, 1000);
        };

    /* ❌ DELETE */

    const handleDelete =
        (eventId: string) => {

            Alert.alert(
                "Delete Event",
                "This cannot be undone.",
                [
                    {
                        text: "Cancel",
                        style: "cancel",
                    },

                    {
                        text: "Delete",

                        style: "destructive",

                        onPress:
                            async () => {

                                try {

                                    await deleteEvent(
                                        eventId
                                    );

                                } catch (e) {

                                    console.log(e);
                                }
                            },
                    },
                ]
            );
        };

    /* ⭐ FEATURE TOGGLE */

    const toggleFeatured =
        async (
            item: any
        ) => {

            try {

                await updateEvent(
                    item.id,
                    {
                        featured:
                            !item.featured,
                    }
                );

            } catch (e) {

                console.log(e);
            }
        };

    /* 👁️ ACTIVE TOGGLE */

    const toggleActive =
        async (
            item: any
        ) => {

            try {

                await updateEvent(
                    item.id,
                    {
                        active:
                            !item.active,
                    }
                );

            } catch (e) {

                console.log(e);
            }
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
                    color="#00d4ff"
                    size="large"
                />

            </View>
        );
    }

    return (

        <View
            style={{
                flex: 1,
                backgroundColor:
                    "#000",

                paddingTop: 70,
            }}
        >

            {/* HEADER */}

            <View
                style={{
                    paddingHorizontal: 20,

                    marginBottom: 24,

                    flexDirection: "row",

                    justifyContent:
                        "space-between",

                    alignItems: "center",
                }}
            >

                <View>

                    <Text
                        style={{
                            color: "white",

                            fontSize: 30,

                            fontWeight: "800",
                        }}
                    >
                        EVENTS
                    </Text>

                    <Text
                        style={{
                            color: "#666",

                            marginTop: 4,
                        }}
                    >
                        {events.length} total events
                    </Text>

                </View>

                <Pressable
                    onPress={() =>
                        router.push(
                            "/create-event"
                        )
                    }

                    style={{
                        backgroundColor:
                            "#00d4ff",

                        paddingVertical: 12,

                        paddingHorizontal: 18,

                        borderRadius: 999,
                    }}
                >

                    <Text
                        style={{
                            color: "#000",

                            fontWeight: "900",
                        }}
                    >
                        + CREATE
                    </Text>

                </Pressable>

            </View>

            {/* LIST */}

            <FlatList
                data={events}

                keyExtractor={(item) =>
                    item.id
                }

                refreshControl={
                    <RefreshControl
                        refreshing={
                            refreshing
                        }
                        onRefresh={
                            handleRefresh
                        }
                        tintColor="#00d4ff"
                    />
                }

                showsVerticalScrollIndicator={
                    false
                }

                contentContainerStyle={{
                    paddingBottom: 180,
                }}

                renderItem={({ item }) => (

                    <View
                        style={{
                            backgroundColor:
                                "#111",

                            marginHorizontal: 16,

                            marginBottom: 18,

                            borderRadius: 26,

                            overflow: "hidden",
                        }}
                    >

                        {/* IMAGE */}

                        <Image
                            source={{
                                uri:
                                    item.image ||
                                    "https://picsum.photos/700",
                            }}

                            style={{
                                width: "100%",
                                height: 220,
                            }}
                        />

                        {/* CONTENT */}

                        <View
                            style={{
                                padding: 18,
                            }}
                        >

                            <Text
                                style={{
                                    color:
                                        "white",

                                    fontSize: 24,

                                    fontWeight:
                                        "800",
                                }}
                            >
                                {item.title}
                            </Text>

                            {!!item.venueName && (

                                <Text
                                    style={{
                                        color:
                                            "#00d4ff",

                                        marginTop:
                                            8,

                                        fontWeight:
                                            "700",
                                    }}
                                >
                                    📍 {
                                        item.venueName
                                    }
                                </Text>
                            )}

                            {!!item.description && (

                                <Text
                                    numberOfLines={3}

                                    style={{
                                        color:
                                            "#888",

                                        marginTop:
                                            12,

                                        lineHeight:
                                            22,
                                    }}
                                >
                                    {
                                        item.description
                                    }
                                </Text>
                            )}

                            {/* BADGES */}

                            <View
                                style={{
                                    flexDirection:
                                        "row",

                                    flexWrap:
                                        "wrap",

                                    marginTop: 18,
                                }}
                            >

                                {item.featured && (

                                    <View
                                        style={{
                                            backgroundColor:
                                                "#ff9500",

                                            paddingVertical:
                                                6,

                                            paddingHorizontal:
                                                12,

                                            borderRadius:
                                                999,

                                            marginRight:
                                                10,
                                        }}
                                    >

                                        <Text
                                            style={{
                                                color:
                                                    "#000",

                                                fontWeight:
                                                    "900",

                                                fontSize:
                                                    12,
                                            }}
                                        >
                                            FEATURED
                                        </Text>

                                    </View>
                                )}

                                <View
                                    style={{
                                        backgroundColor:
                                            item.active
                                                ? "#00d4ff"
                                                : "#333",

                                        paddingVertical:
                                            6,

                                        paddingHorizontal:
                                            12,

                                        borderRadius:
                                            999,
                                    }}
                                >

                                    <Text
                                        style={{
                                            color:
                                                item.active
                                                    ? "#000"
                                                    : "#aaa",

                                            fontWeight:
                                                "900",

                                            fontSize:
                                                12,
                                        }}
                                    >
                                        {item.active
                                            ? "LIVE"
                                            : "HIDDEN"}
                                    </Text>

                                </View>

                            </View>

                            {/* ACTIONS */}

                            <View
                                style={{
                                    flexDirection:
                                        "row",

                                    flexWrap:
                                        "wrap",

                                    marginTop: 24,

                                    gap: 10,
                                }}
                            >

                                {/* FEATURE */}

                                <Pressable
                                    onPress={() =>
                                        toggleFeatured(
                                            item
                                        )
                                    }

                                    style={{
                                        backgroundColor:
                                            item.featured
                                                ? "#ff9500"
                                                : "#222",

                                        paddingVertical:
                                            12,

                                        paddingHorizontal:
                                            16,

                                        borderRadius:
                                            999,
                                    }}
                                >

                                    <Text
                                        style={{
                                            color:
                                                item.featured
                                                    ? "#000"
                                                    : "#fff",

                                            fontWeight:
                                                "800",
                                        }}
                                    >
                                        {item.featured
                                            ? "UNFEATURE"
                                            : "FEATURE"}
                                    </Text>

                                </Pressable>

                                {/* ACTIVE */}

                                <Pressable
                                    onPress={() =>
                                        toggleActive(
                                            item
                                        )
                                    }

                                    style={{
                                        backgroundColor:
                                            item.active
                                                ? "#00d4ff"
                                                : "#333",

                                        paddingVertical:
                                            12,

                                        paddingHorizontal:
                                            16,

                                        borderRadius:
                                            999,
                                    }}
                                >

                                    <Text
                                        style={{
                                            color:
                                                item.active
                                                    ? "#000"
                                                    : "#fff",

                                            fontWeight:
                                                "800",
                                        }}
                                    >
                                        {item.active
                                            ? "HIDE"
                                            : "SHOW"}
                                    </Text>

                                </Pressable>

                                {/* DELETE */}

                                <Pressable
                                    onPress={() =>
                                        handleDelete(
                                            item.id
                                        )
                                    }

                                    style={{
                                        backgroundColor:
                                            "#ff2d55",

                                        paddingVertical:
                                            12,

                                        paddingHorizontal:
                                            16,

                                        borderRadius:
                                            999,
                                    }}
                                >

                                    <Text
                                        style={{
                                            color:
                                                "white",

                                            fontWeight:
                                                "900",
                                        }}
                                    >
                                        DELETE
                                    </Text>

                                </Pressable>

                            </View>

                        </View>

                    </View>
                )}

                ListEmptyComponent={() => (

                    <View
                        style={{
                            alignItems:
                                "center",

                            marginTop: 140,
                        }}
                    >

                        <Text
                            style={{
                                color:
                                    "#666",

                                fontSize:
                                    18,
                            }}
                        >
                            No events found
                        </Text>

                    </View>
                )}
            />

        </View>
    );
}