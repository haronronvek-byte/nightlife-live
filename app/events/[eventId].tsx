import { useEffect, useState } from "react";

import {
    View,
    Text,
    Image,
    ScrollView,
    Pressable,
    ActivityIndicator,
    Linking,
    Share,
    FlatList,
} from "react-native";

import {
    useLocalSearchParams,
    useRouter,
} from "expo-router";

import {
    getEventById,
    getVenueById,
} from "@/src/services/venueService";

import {
    attendEvent,
    leaveEvent,
    subscribeToEventAttendees,
    isUserAttending,
} from "@/src/services/bookingService";

import { getUserById }
    from "@/src/services/userService";

import { useAuth }
    from "@/src/context/AuthContext";

export default function EventDetailsScreen() {

    const { eventId } =
        useLocalSearchParams();

    const router =
        useRouter();

    const { user } =
        useAuth();

    const [event, setEvent] =
        useState<any>(null);

    const [venue, setVenue] =
        useState<any>(null);

    const [loading, setLoading] =
        useState(true);

    const [attendees, setAttendees] =
        useState<any[]>([]);

    const [joined, setJoined] =
        useState(false);

    /* 🔥 LOAD EVENT */

    useEffect(() => {

        loadData();

    }, [eventId]);

    const loadData =
        async () => {

            if (!eventId) {
                return;
            }

            try {

                const eventData =
                    await getEventById(
                        eventId as string
                    );

                if (!eventData) {
                    return;
                }

                setEvent(
                    eventData
                );

                if (
                    eventData.venueId
                ) {

                    const venueData =
                        await getVenueById(
                            eventData.venueId
                        );

                    setVenue(
                        venueData
                    );
                }

                if (user) {

                    const attending =
                        await isUserAttending({
                            userId:
                                user.uid,

                            eventId:
                                eventId as string,
                        });

                    setJoined(
                        attending
                    );
                }

            } catch (error) {

                console.log(
                    error
                );

            } finally {

                setLoading(false);
            }
        };

    /* 👥 LIVE ATTENDEES */

    useEffect(() => {

        if (!eventId) {
            return;
        }

        const unsubscribe =
            subscribeToEventAttendees(
                eventId as string,

                async (
                    attendeeDocs
                ) => {

                    const users =
                        await Promise.all(

                            attendeeDocs.map(
                                async (
                                    attendee: any
                                ) => {

                                    return await getUserById(
                                        attendee.userId
                                    );
                                }
                            )
                        );

                    setAttendees(
                        users.filter(
                            Boolean
                        )
                    );
                }
            );

        return unsubscribe;

    }, [eventId]);

    /* 🎟️ JOIN EVENT */

    const handleAttend =
        async () => {

            if (
                !user ||
                !event
            ) {
                return;
            }

            try {

                if (joined) {

                    await leaveEvent({
                        userId:
                            user.uid,

                        eventId:
                            event.id,
                    });

                    setJoined(
                        false
                    );

                } else {

                    await attendEvent({
                        userId:
                            user.uid,

                        eventId:
                            event.id,

                        venueId:
                            event.venueId,
                    });

                    setJoined(
                        true
                    );
                }

            } catch (error) {

                console.log(
                    error
                );
            }
        };

    /* 🔥 EVENT ENERGY */

    const getEnergyText =
        () => {

            if (
                attendees.length > 50
            ) {
                return "This event is going crazy tonight 🔥";
            }

            if (
                attendees.length > 20
            ) {
                return "Big crowd expected tonight 🍾";
            }

            if (
                attendees.length > 5
            ) {
                return "People are starting to arrive 👀";
            }

            return "Early vibes tonight 😴";
        };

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
                />

            </View>
        );
    }

    if (!event) {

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

                <Text
                    style={{
                        color:
                            "white",
                    }}
                >
                    Event not found
                </Text>

            </View>
        );
    }

    return (

        <ScrollView
            style={{
                flex: 1,
                backgroundColor:
                    "#000",
            }}
            contentContainerStyle={{
                paddingBottom: 120,
            }}
        >

            {/* 🎉 HERO IMAGE */}

            <Image
                source={{
                    uri:
                        event.image ||
                        "https://picsum.photos/900/700",
                }}
                style={{
                    width: "100%",
                    height: 360,
                }}
            />

            <View
                style={{
                    padding: 22,
                }}
            >

                {/* 🏷️ TITLE */}

                <Text
                    style={{
                        color: "white",

                        fontSize: 34,

                        fontWeight:
                            "700",
                    }}
                >
                    {event.title}
                </Text>

                {/* 🏷️ CATEGORY */}

                {!!event.category && (

                    <View
                        style={{
                            backgroundColor:
                                "#111",

                            alignSelf:
                                "flex-start",

                            marginTop: 18,

                            paddingVertical: 10,

                            paddingHorizontal: 16,

                            borderRadius: 999,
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
                            {event.category}
                        </Text>

                    </View>
                )}

                {/* 📍 VENUE */}

                {!!venue?.name && (

                    <Pressable
                        onPress={() => {

                            router.push({
                                pathname:
                                    "/venue/[venueId]",

                                params:
                                {
                                    venueId:
                                        venue.id,
                                },
                            });
                        }}
                    >

                        <Text
                            style={{
                                color:
                                    "#00d4ff",

                                marginTop:
                                    18,

                                fontSize:
                                    18,
                            }}
                        >
                            📍 {
                                venue.name
                            }
                        </Text>

                    </Pressable>
                )}

                {/* 📅 DATE */}

                {!!event.date && (

                    <Text
                        style={{
                            color:
                                "#aaa",

                            marginTop:
                                14,

                            fontSize:
                                16,
                        }}
                    >
                        📅 {
                            event.date
                        }
                    </Text>
                )}

                {/* 💸 PRICE */}

                <Text
                    style={{
                        color:
                            "#00ffcc",

                        marginTop:
                            12,

                        fontSize:
                            18,

                        fontWeight:
                            "700",
                    }}
                >
                    {event.price
                        ? `£${event.price}`
                        : "Free Entry"}
                </Text>

                {/* 🔥 ENERGY */}

                <View
                    style={{
                        backgroundColor:
                            "#111",

                        padding: 18,

                        borderRadius: 18,

                        marginTop: 26,
                    }}
                >

                    <Text
                        style={{
                            color:
                                "#00ffcc",

                            fontSize:
                                22,

                            fontWeight:
                                "700",
                        }}
                    >
                        🔥 Trending Tonight
                    </Text>

                    <Text
                        style={{
                            color:
                                "#aaa",

                            marginTop: 10,

                            lineHeight:
                                24,
                        }}
                    >
                        {
                            getEnergyText()
                        }
                    </Text>

                </View>

                {/* 📝 DESCRIPTION */}

                {!!event.description && (

                    <View
                        style={{
                            marginTop:
                                35,
                        }}
                    >

                        <Text
                            style={{
                                color:
                                    "white",

                                fontSize:
                                    24,

                                fontWeight:
                                    "700",

                                marginBottom:
                                    14,
                            }}
                        >
                            About Event
                        </Text>

                        <Text
                            style={{
                                color:
                                    "#bbb",

                                lineHeight:
                                    28,

                                fontSize:
                                    16,
                            }}
                        >
                            {
                                event.description
                            }
                        </Text>

                    </View>
                )}

                {/* 🎧 MUSIC */}

                {!!event.musicGenres?.length && (

                    <View
                        style={{
                            marginTop:
                                35,
                        }}
                    >

                        <Text
                            style={{
                                color:
                                    "white",

                                fontSize:
                                    24,

                                fontWeight:
                                    "700",

                                marginBottom:
                                    14,
                            }}
                        >
                            Music
                        </Text>

                        <View
                            style={{
                                flexDirection:
                                    "row",

                                flexWrap:
                                    "wrap",

                                gap: 10,
                            }}
                        >

                            {event.musicGenres.map(
                                (
                                    genre: string,
                                    index: number
                                ) => (

                                    <View
                                        key={
                                            index
                                        }
                                        style={{
                                            backgroundColor:
                                                "#111",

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
                                                    "600",
                                            }}
                                        >
                                            {
                                                genre
                                            }
                                        </Text>

                                    </View>
                                )
                            )}

                        </View>

                    </View>
                )}

                {/* 👥 ATTENDEES */}

                <View
                    style={{
                        marginTop:
                            40,
                    }}
                >

                    <Text
                        style={{
                            color:
                                "white",

                            fontSize:
                                24,

                            fontWeight:
                                "700",

                            marginBottom:
                                18,
                        }}
                    >
                        People Going ({
                            attendees.length
                        })
                    </Text>

                    <FlatList
                        horizontal
                        data={attendees}
                        keyExtractor={(
                            item
                        ) => item.id}
                        showsHorizontalScrollIndicator={
                            false
                        }
                        renderItem={({
                            item,
                        }) => (

                            <Pressable
                                onPress={() => {

                                    router.push({
                                        pathname:
                                            "/profile/[userId]",

                                        params:
                                        {
                                            userId:
                                                item.id,
                                        },
                                    });
                                }}
                                style={{
                                    marginRight:
                                        16,

                                    alignItems:
                                        "center",
                                }}
                            >

                                <Image
                                    source={{
                                        uri:
                                            item.profileImage ||
                                            "https://picsum.photos/100",
                                    }}
                                    style={{
                                        width:
                                            74,

                                        height:
                                            74,

                                        borderRadius:
                                            37,

                                        borderWidth:
                                            2,

                                        borderColor:
                                            "#00d4ff",
                                    }}
                                />

                                <Text
                                    style={{
                                        color:
                                            "white",

                                        marginTop:
                                            8,

                                        fontSize:
                                            13,
                                    }}
                                >
                                    @
                                    {
                                        item.username
                                    }
                                </Text>

                            </Pressable>
                        )}
                    />

                </View>

                {/* 🎟️ ACTION BUTTON */}

                <Pressable
                    onPress={
                        handleAttend
                    }
                    style={{
                        backgroundColor:
                            joined
                                ? "#00aa66"
                                : "#007AFF",

                        marginTop:
                            40,

                        paddingVertical:
                            18,

                        borderRadius:
                            18,

                        alignItems:
                            "center",
                    }}
                >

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
                        {joined
                            ? "✓ You're Going"
                            : "Attend Event"}
                    </Text>

                </Pressable>

                {/* 🔗 ACTIONS */}

                <View
                    style={{
                        flexDirection:
                            "row",

                        flexWrap:
                            "wrap",

                        gap: 12,

                        marginTop:
                            18,
                    }}
                >

                    {/* 📍 DIRECTIONS */}

                    <Pressable
                        onPress={() => {

                            const lat =
                                venue?.latitude ||
                                venue?.location?.latitude;

                            const lng =
                                venue?.longitude ||
                                venue?.location?.longitude;

                            if (
                                !lat ||
                                !lng
                            ) {
                                return;
                            }

                            Linking.openURL(
                                `https://maps.google.com/?q=${lat},${lng}`
                            );
                        }}
                        style={{
                            flex: 1,

                            minWidth: 140,

                            backgroundColor:
                                "#111",

                            paddingVertical:
                                16,

                            borderRadius:
                                16,

                            alignItems:
                                "center",
                        }}
                    >

                        <Text
                            style={{
                                color:
                                    "white",
                            }}
                        >
                            📍 Directions
                        </Text>

                    </Pressable>

                    {/* 📸 INSTAGRAM */}

                    {!!venue?.instagram && (

                        <Pressable
                            onPress={() => {

                                const url =
                                    venue.instagram.startsWith(
                                        "http"
                                    )
                                        ? venue.instagram
                                        : `https://instagram.com/${venue.instagram.replace("@", "")}`;

                                Linking.openURL(
                                    url
                                );
                            }}
                            style={{
                                flex: 1,

                                minWidth: 140,

                                backgroundColor:
                                    "#111",

                                paddingVertical:
                                    16,

                                borderRadius:
                                    16,

                                alignItems:
                                    "center",
                            }}
                        >

                            <Text
                                style={{
                                    color:
                                        "#ff4fd8",
                                }}
                            >
                                📸 Instagram
                            </Text>

                        </Pressable>
                    )}

                    {/* 🔗 SHARE */}

                    <Pressable
                        onPress={() => {

                            Share.share({
                                message:
                                    `Check out ${event.title} on Nightlife`,
                            });
                        }}
                        style={{
                            flex: 1,

                            minWidth: 140,

                            backgroundColor:
                                "#111",

                            paddingVertical:
                                16,

                            borderRadius:
                                16,

                            alignItems:
                                "center",
                        }}
                    >

                        <Text
                            style={{
                                color:
                                    "white",
                            }}
                        >
                            🔗 Share
                        </Text>

                    </Pressable>

                </View>

            </View>

        </ScrollView>
    );
}