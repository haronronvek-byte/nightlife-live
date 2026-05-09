import { useEffect, useMemo, useState } from "react";

import {
    View,
    Text,
    Image,
    FlatList,
    Pressable,
    ActivityIndicator,
    ScrollView,
} from "react-native";

import { useRouter } from "expo-router";

import {
    subscribeToEvents,
    getVenueById,
} from "@/src/services/venueService";

const categories = [
    "All",
    "Tonight",
    "Afrobeats",
    "House",
    "Techno",
    "Student",
    "VIP",
];

export default function EventsScreen() {

    const router =
        useRouter();

    const [events, setEvents] =
        useState<any[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [selectedCategory,
        setSelectedCategory] =
        useState("All");

    /* 🔥 LIVE EVENTS */

    useEffect(() => {

        const unsubscribe =
            subscribeToEvents(
                async (
                    eventData
                ) => {

                    const enriched =
                        await Promise.all(

                            eventData.map(
                                async (
                                    event
                                ) => {

                                    let venue =
                                        null;

                                    if (
                                        event.venueId
                                    ) {

                                        venue =
                                            await getVenueById(
                                                event.venueId
                                            );
                                    }

                                    return {
                                        ...event,
                                        venue,
                                    };
                                }
                            )
                        );

                    setEvents(
                        enriched
                    );

                    setLoading(
                        false
                    );
                }
            );

        return unsubscribe;

    }, []);

    /* 🔥 FILTERED EVENTS */

    const filteredEvents =
        useMemo(() => {

            if (
                selectedCategory ===
                "All"
            ) {
                return events;
            }

            return events.filter(
                (event) => {

                    const category =
                        event.category
                            ?.toLowerCase() || "";

                    return category.includes(
                        selectedCategory.toLowerCase()
                    );
                }
            );

        }, [
            events,
            selectedCategory,
        ]);

    /* 🔥 LOADING */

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
                paddingTop: 60,
            }}
        >

            {/* 🔥 HEADER */}

            <View
                style={{
                    paddingHorizontal:
                        20,
                    marginBottom: 20,
                }}
            >

                <Text
                    style={{
                        color:
                            "white",
                        fontSize: 36,
                        fontWeight:
                            "800",
                    }}
                >
                    Tonight 🔥
                </Text>

                <Text
                    style={{
                        color:
                            "#777",
                        marginTop: 8,
                        fontSize: 15,
                    }}
                >
                    Discover nightlife happening now
                </Text>

            </View>

            {/* 🎵 CATEGORIES */}

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={
                    false
                }
                contentContainerStyle={{
                    paddingHorizontal:
                        20,
                    paddingBottom: 10,
                }}
            >

                {categories.map(
                    (category) => {

                        const active =
                            selectedCategory ===
                            category;

                        return (

                            <Pressable
                                key={
                                    category
                                }
                                onPress={() =>
                                    setSelectedCategory(
                                        category
                                    )
                                }
                                style={{
                                    backgroundColor:
                                        active
                                            ? "#00d4ff"
                                            : "#111",

                                    paddingVertical:
                                        10,

                                    paddingHorizontal:
                                        18,

                                    borderRadius:
                                        999,

                                    marginRight:
                                        10,
                                }}
                            >

                                <Text
                                    style={{
                                        color:
                                            active
                                                ? "#000"
                                                : "white",

                                        fontWeight:
                                            "700",
                                    }}
                                >
                                    {
                                        category
                                    }
                                </Text>

                            </Pressable>
                        );
                    }
                )}

            </ScrollView>

            {/* 🎉 EVENTS */}

            <FlatList
                data={
                    filteredEvents
                }
                keyExtractor={(
                    item
                ) => item.id}
                contentContainerStyle={{
                    paddingHorizontal:
                        20,

                    paddingTop: 20,

                    paddingBottom:
                        160,
                }}
                showsVerticalScrollIndicator={
                    false
                }
                ListEmptyComponent={() => (

                    <View
                        style={{
                            alignItems:
                                "center",

                            marginTop:
                                80,
                        }}
                    >

                        <Text
                            style={{
                                color:
                                    "#777",

                                fontSize:
                                    18,
                            }}
                        >
                            No events found
                        </Text>

                    </View>
                )}
                renderItem={({
                    item,
                }) => (

                    <Pressable
                        onPress={() => {

                            router.push({
                                pathname:
                                    "/events/[eventId]",

                                params:
                                {
                                    eventId:
                                        item.id,
                                },
                            });
                        }}
                        style={{
                            backgroundColor:
                                "#111",

                            borderRadius:
                                28,

                            overflow:
                                "hidden",

                            marginBottom:
                                28,
                        }}
                    >

                        {/* 📸 IMAGE */}

                        <Image
                            source={{
                                uri:
                                    item.image ||
                                    "https://picsum.photos/700/500",
                            }}
                            style={{
                                width:
                                    "100%",

                                height:
                                    240,
                            }}
                        />

                        {/* 🔥 TRENDING */}

                        <View
                            style={{
                                position:
                                    "absolute",

                                top: 18,

                                left: 18,

                                backgroundColor:
                                    "#ff2d55",

                                paddingVertical:
                                    8,

                                paddingHorizontal:
                                    14,

                                borderRadius:
                                    999,
                            }}
                        >

                            <Text
                                style={{
                                    color:
                                        "white",

                                    fontWeight:
                                        "800",

                                    fontSize:
                                        12,
                                }}
                            >
                                TRENDING
                            </Text>

                        </View>

                        {/* 📝 CONTENT */}

                        <View
                            style={{
                                padding: 20,
                            }}
                        >

                            {/* TITLE */}

                            <Text
                                style={{
                                    color:
                                        "white",

                                    fontSize:
                                        26,

                                    fontWeight:
                                        "800",
                                }}
                            >
                                {
                                    item.title
                                }
                            </Text>

                            {/* VENUE */}

                            {!!item.venue
                                ?.name && (

                                    <Pressable
                                        onPress={() => {

                                            router.push({
                                                pathname:
                                                    "/venue/[venueId]",

                                                params:
                                                {
                                                    venueId:
                                                        item
                                                            .venue
                                                            .id,
                                                },
                                            });
                                        }}
                                    >

                                        <Text
                                            style={{
                                                color:
                                                    "#00d4ff",

                                                marginTop:
                                                    10,

                                                fontSize:
                                                    16,

                                                fontWeight:
                                                    "600",
                                            }}
                                        >
                                            📍 {
                                                item
                                                    .venue
                                                    .name
                                            }
                                        </Text>

                                    </Pressable>
                                )}

                            {/* DATE */}

                            {!!item.date && (

                                <Text
                                    style={{
                                        color:
                                            "#aaa",

                                        marginTop:
                                            12,

                                        fontSize:
                                            15,
                                    }}
                                >
                                    📅 {
                                        item.date
                                    }
                                </Text>
                            )}

                            {/* DESCRIPTION */}

                            {!!item.description && (

                                <Text
                                    numberOfLines={
                                        3
                                    }
                                    style={{
                                        color:
                                            "#777",

                                        marginTop:
                                            14,

                                        lineHeight:
                                            24,

                                        fontSize:
                                            15,
                                    }}
                                >
                                    {
                                        item.description
                                    }
                                </Text>
                            )}

                            {/* META */}

                            <View
                                style={{
                                    flexDirection:
                                        "row",

                                    flexWrap:
                                        "wrap",

                                    gap: 10,

                                    marginTop:
                                        20,
                                }}
                            >

                                {!!item.category && (

                                    <View
                                        style={{
                                            backgroundColor:
                                                "#1d1d1d",

                                            paddingVertical:
                                                10,

                                            paddingHorizontal:
                                                16,

                                            borderRadius:
                                                999,
                                        }}
                                    >

                                        <Text
                                            style={{
                                                color:
                                                    "#00d4ff",

                                                fontWeight:
                                                    "700",
                                            }}
                                        >
                                            {
                                                item.category
                                            }
                                        </Text>

                                    </View>
                                )}

                                {!!item.price && (

                                    <View
                                        style={{
                                            backgroundColor:
                                                "#1d1d1d",

                                            paddingVertical:
                                                10,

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
                                                    "700",
                                            }}
                                        >
                                            £{
                                                item.price
                                            }
                                        </Text>

                                    </View>
                                )}

                                <View
                                    style={{
                                        backgroundColor:
                                            "#1d1d1d",

                                        paddingVertical:
                                            10,

                                        paddingHorizontal:
                                            16,

                                        borderRadius:
                                            999,
                                    }}
                                >

                                    <Text
                                        style={{
                                            color:
                                                "#00ffcc",

                                            fontWeight:
                                                "700",
                                        }}
                                    >
                                        🔥 {
                                            item.attendees
                                                ?.length || 0
                                        } going
                                    </Text>

                                </View>

                            </View>

                        </View>

                    </Pressable>
                )}
            />

        </View>
    );
}