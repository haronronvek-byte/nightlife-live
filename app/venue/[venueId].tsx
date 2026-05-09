import { useEffect, useState } from "react";

import {
    View,
    Text,
    Image,
    FlatList,
    Pressable,
    ScrollView,
    Linking,
    Share,
    StyleSheet,
} from "react-native";

import {
    useLocalSearchParams,
    useRouter,
} from "expo-router";

import {
    doc,
    getDoc,
    collection,
    query,
    where,
    onSnapshot,
} from "firebase/firestore";

import { LinearGradient } from "expo-linear-gradient";

import { db } from "@/src/services/firebase";

import { getUserById } from "@/src/services/userService";

import { useAuth } from "@/src/context/AuthContext";

import {
    attendEvent,
    leaveEvent,
    subscribeToEventAttendees,
    isUserAttending,
} from "@/src/services/bookingService";

export default function VenueScreen() {

    const { venueId } =
        useLocalSearchParams();

    const router =
        useRouter();

    const { user } =
        useAuth();

    const [venue, setVenue] =
        useState<any>(null);

    const [people, setPeople] =
        useState<any[]>([]);

    const [events, setEvents] =
        useState<any[]>([]);

    const [crowdLevel, setCrowdLevel] =
        useState("Quiet 😴");

    const [attendeeCounts,
        setAttendeeCounts] =
        useState<Record<string, number>>({});

    const [joinedEvents,
        setJoinedEvents] =
        useState<Record<string, boolean>>({});

    /* 🔥 LOAD VENUE */

    useEffect(() => {

        loadVenue();

    }, [venueId]);

    const loadVenue =
        async () => {

            if (!venueId) return;

            const venueDoc =
                await getDoc(
                    doc(
                        db,
                        "venues",
                        venueId as string
                    )
                );

            if (!venueDoc.exists()) {
                return;
            }

            setVenue({
                id: venueDoc.id,
                ...venueDoc.data(),
            });
        };

    /* 👥 LIVE PEOPLE */

    useEffect(() => {

        if (!venueId) return;

        const q = query(
            collection(db, "presence"),

            where(
                "venueId",
                "==",
                venueId
            )
        );

        const unsubscribe =
            onSnapshot(
                q,
                async (snapshot) => {

                    const users =
                        await Promise.all(

                            snapshot.docs.map(
                                async (
                                    docSnap
                                ) => {

                                    const data =
                                        docSnap.data();

                                    return await getUserById(
                                        data.userId
                                    );
                                }
                            )
                        );

                    const cleanUsers =
                        users.filter(Boolean);

                    setPeople(cleanUsers);

                    if (
                        cleanUsers.length > 40
                    ) {

                        setCrowdLevel(
                            "Packed 🔥"
                        );

                    } else if (
                        cleanUsers.length > 20
                    ) {

                        setCrowdLevel(
                            "Busy 🍸"
                        );

                    } else if (
                        cleanUsers.length > 5
                    ) {

                        setCrowdLevel(
                            "Active 👀"
                        );

                    } else {

                        setCrowdLevel(
                            "Quiet 😴"
                        );
                    }
                }
            );

        return unsubscribe;

    }, [venueId]);

    /* 🎉 LIVE EVENTS */

    useEffect(() => {

        if (!venueId) return;

        const q = query(
            collection(db, "events"),

            where(
                "venueId",
                "==",
                venueId
            )
        );

        const unsubscribe =
            onSnapshot(
                q,
                (snapshot) => {

                    const data =
                        snapshot.docs.map(
                            (docSnap) => ({
                                id: docSnap.id,
                                ...docSnap.data(),
                            })
                        );

                    setEvents(data);
                }
            );

        return unsubscribe;

    }, [venueId]);

    /* 👥 LIVE ATTENDEES */

    useEffect(() => {

        const unsubscribes: any[] =
            [];

        events.forEach((event) => {

            const unsubscribe =
                subscribeToEventAttendees(
                    event.id,
                    (attendees) => {

                        setAttendeeCounts(
                            (prev) => ({
                                ...prev,
                                [event.id]:
                                    attendees.length,
                            })
                        );
                    }
                );

            unsubscribes.push(
                unsubscribe
            );

            if (user) {

                isUserAttending({
                    userId: user.uid,
                    eventId: event.id,
                }).then((joined) => {

                    setJoinedEvents(
                        (prev) => ({
                            ...prev,
                            [event.id]:
                                joined,
                        })
                    );
                });
            }
        });

        return () => {

            unsubscribes.forEach(
                (u) => u()
            );
        };

    }, [events, user]);

    /* 📸 INSTAGRAM */

    const openInstagram =
        async () => {

            if (!venue?.instagram)
                return;

            try {

                let value =
                    venue.instagram;

                value =
                    value.replace("@", "");

                if (
                    !value.startsWith(
                        "http"
                    )
                ) {

                    value =
                        `https://instagram.com/${value}`;
                }

                await Linking.openURL(
                    value
                );

            } catch {

                console.log(
                    "Instagram failed"
                );
            }
        };

    /* 📍 DIRECTIONS */

    const openDirections =
        async () => {

            if (
                venue?.location
            ) {

                await Linking.openURL(
                    `https://maps.google.com/?q=${venue.location.latitude},${venue.location.longitude}`
                );
            }
        };

    /* 🔗 SHARE */

    const handleShare =
        async () => {

            await Share.share({
                message:
                    `Check out ${venue.name} on Nightlife 🔥`,
            });
        };

    if (!venue) {

        return (

            <View
                style={
                    styles.loadingContainer
                }
            >

                <Text
                    style={
                        styles.loadingText
                    }
                >
                    Loading venue...
                </Text>

            </View>
        );
    }

    return (

        <ScrollView
            style={
                styles.container
            }
            showsVerticalScrollIndicator={
                false
            }
        >

            {/* 🖼️ HERO */}

            <View>

                <Image
                    source={{
                        uri:
                            venue.image ||
                            "https://picsum.photos/900/700",
                    }}
                    style={
                        styles.heroImage
                    }
                />

                <LinearGradient
                    colors={[
                        "transparent",
                        "#000",
                    ]}
                    style={
                        styles.overlay
                    }
                />

                <View
                    style={
                        styles.heroContent
                    }
                >

                    {!!venue.category && (

                        <View
                            style={
                                styles.categoryBadge
                            }
                        >

                            <Text
                                style={
                                    styles.categoryText
                                }
                            >
                                {
                                    venue.category
                                }
                            </Text>

                        </View>
                    )}

                    <Text
                        style={
                            styles.venueName
                        }
                    >
                        {venue.name}
                    </Text>

                    {!!venue.city && (

                        <Text
                            style={
                                styles.cityText
                            }
                        >
                            📍 {
                                venue.city
                            }
                        </Text>
                    )}

                </View>

            </View>

            {/* 🔥 CONTENT */}

            <View
                style={
                    styles.content
                }
            >

                {/* 👥 CROWD */}

                <View
                    style={
                        styles.crowdCard
                    }
                >

                    <Text
                        style={
                            styles.crowdTitle
                        }
                    >
                        {crowdLevel}
                    </Text>

                    <Text
                        style={
                            styles.crowdText
                        }
                    >
                        {
                            people.length
                        } people here now
                    </Text>

                </View>

                {/* ⚡ QUICK ACTIONS */}

                <View
                    style={
                        styles.actionsRow
                    }
                >

                    <Pressable
                        onPress={
                            openDirections
                        }
                        style={
                            styles.actionButton
                        }
                    >

                        <Text
                            style={
                                styles.actionButtonText
                            }
                        >
                            📍 Directions
                        </Text>

                    </Pressable>

                    <Pressable
                        onPress={
                            handleShare
                        }
                        style={
                            styles.actionButton
                        }
                    >

                        <Text
                            style={
                                styles.actionButtonText
                            }
                        >
                            🔗 Share
                        </Text>

                    </Pressable>

                </View>

                {!!venue.instagram && (

                    <Pressable
                        onPress={
                            openInstagram
                        }
                        style={
                            styles.instagramButton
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

                {/* 📝 ABOUT */}

                {!!venue.description && (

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
                                styles.description
                            }
                        >
                            {
                                venue.description
                            }
                        </Text>

                    </View>
                )}

                {/* 🎵 GENRES */}

                {!!venue.musicGenres?.length && (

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
                            Music
                        </Text>

                        <View
                            style={
                                styles.tagsContainer
                            }
                        >

                            {venue.musicGenres.map(
                                (
                                    genre: string,
                                    index: number
                                ) => (

                                    <View
                                        key={
                                            index
                                        }
                                        style={
                                            styles.tag
                                        }
                                    >

                                        <Text
                                            style={
                                                styles.tagText
                                            }
                                        >
                                            {genre}
                                        </Text>

                                    </View>
                                )
                            )}

                        </View>

                    </View>
                )}

                {/* 👥 PEOPLE */}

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
                        People Here
                    </Text>

                    <FlatList
                        horizontal
                        data={people}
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
                                style={
                                    styles.personCard
                                }
                            >

                                <Image
                                    source={{
                                        uri:
                                            item.profileImage ||
                                            "https://picsum.photos/100",
                                    }}
                                    style={
                                        styles.personImage
                                    }
                                />

                                <Text
                                    style={
                                        styles.personName
                                    }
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

                {/* 🎉 EVENTS */}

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
                        Tonight's Events
                    </Text>

                    <FlatList
                        scrollEnabled={
                            false
                        }
                        data={events}
                        keyExtractor={(
                            item
                        ) => item.id}
                        renderItem={({
                            item,
                        }) => (

                            <View
                                style={
                                    styles.eventCard
                                }
                            >

                                {!!item.image && (

                                    <Image
                                        source={{
                                            uri:
                                                item.image,
                                        }}
                                        style={
                                            styles.eventImage
                                        }
                                    />
                                )}

                                <Text
                                    style={
                                        styles.eventTitle
                                    }
                                >
                                    {
                                        item.title
                                    }
                                </Text>

                                {!!item.date && (

                                    <Text
                                        style={
                                            styles.eventDate
                                        }
                                    >
                                        📅 {
                                            item.date
                                        }
                                    </Text>
                                )}

                                <Text
                                    style={
                                        styles.attendeesText
                                    }
                                >
                                    👥 {
                                        attendeeCounts[
                                        item.id
                                        ] || 0
                                    } attending
                                </Text>

                                <Pressable
                                    onPress={async () => {

                                        if (
                                            !user
                                        )
                                            return;

                                        const joined =
                                            joinedEvents[
                                            item.id
                                            ];

                                        if (
                                            joined
                                        ) {

                                            await leaveEvent({
                                                userId:
                                                    user.uid,

                                                eventId:
                                                    item.id,
                                            });

                                            setJoinedEvents(
                                                (
                                                    prev
                                                ) => ({
                                                    ...prev,
                                                    [item.id]:
                                                        false,
                                                })
                                            );

                                        } else {

                                            await attendEvent({
                                                userId:
                                                    user.uid,

                                                eventId:
                                                    item.id,

                                                venueId:
                                                    venue.id,
                                            });

                                            setJoinedEvents(
                                                (
                                                    prev
                                                ) => ({
                                                    ...prev,
                                                    [item.id]:
                                                        true,
                                                })
                                            );
                                        }
                                    }}
                                    style={[
                                        styles.joinButton,
                                        {
                                            backgroundColor:
                                                joinedEvents[
                                                    item.id
                                                ]
                                                    ? "#00aa66"
                                                    : "#007AFF",
                                        },
                                    ]}
                                >

                                    <Text
                                        style={
                                            styles.joinButtonText
                                        }
                                    >
                                        {joinedEvents[
                                            item.id
                                        ]
                                            ? "✓ Going"
                                            : "Attend Event"}
                                    </Text>

                                </Pressable>

                            </View>
                        )}
                    />

                </View>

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
    },

    heroImage: {

        width: "100%",

        height: 420,
    },

    overlay: {

        position: "absolute",

        bottom: 0,

        width: "100%",

        height: 200,
    },

    heroContent: {

        position: "absolute",

        bottom: 30,

        left: 20,

        right: 20,
    },

    categoryBadge: {

        alignSelf:
            "flex-start",

        backgroundColor:
            "#00d4ff",

        paddingVertical: 6,

        paddingHorizontal: 12,

        borderRadius: 999,

        marginBottom: 14,
    },

    categoryText: {

        color: "#000",

        fontWeight: "700",
    },

    venueName: {

        color: "white",

        fontSize: 38,

        fontWeight: "800",
    },

    cityText: {

        color: "#ccc",

        marginTop: 8,

        fontSize: 16,
    },

    content: {

        padding: 20,
    },

    crowdCard: {

        backgroundColor:
            "#111",

        borderRadius: 24,

        padding: 20,
    },

    crowdTitle: {

        color: "#00ffcc",

        fontSize: 26,

        fontWeight: "800",
    },

    crowdText: {

        color: "#888",

        marginTop: 6,
    },

    actionsRow: {

        flexDirection:
            "row",

        gap: 12,

        marginTop: 20,
    },

    actionButton: {

        flex: 1,

        backgroundColor:
            "#111",

        padding: 16,

        borderRadius: 18,

        alignItems:
            "center",
    },

    actionButtonText: {

        color: "white",

        fontWeight: "700",
    },

    instagramButton: {

        backgroundColor:
            "#111",

        marginTop: 14,

        padding: 18,

        borderRadius: 18,

        alignItems:
            "center",
    },

    instagramText: {

        color: "#ff4fd8",

        fontWeight: "700",
    },

    section: {

        marginTop: 36,
    },

    sectionTitle: {

        color: "white",

        fontSize: 24,

        fontWeight: "800",

        marginBottom: 18,
    },

    description: {

        color: "#bbb",

        fontSize: 16,

        lineHeight: 28,
    },

    tagsContainer: {

        flexDirection:
            "row",

        flexWrap:
            "wrap",

        gap: 10,
    },

    tag: {

        backgroundColor:
            "#111",

        paddingVertical: 10,

        paddingHorizontal: 16,

        borderRadius: 999,
    },

    tagText: {

        color: "#00d4ff",

        fontWeight: "700",
    },

    personCard: {

        marginRight: 16,

        alignItems:
            "center",
    },

    personImage: {

        width: 80,

        height: 80,

        borderRadius: 40,

        borderWidth: 2,

        borderColor:
            "#00ffcc",

        marginBottom: 10,
    },

    personName: {

        color: "white",

        fontSize: 13,
    },

    eventCard: {

        backgroundColor:
            "#111",

        borderRadius: 24,

        padding: 18,

        marginBottom: 18,
    },

    eventImage: {

        width: "100%",

        height: 180,

        borderRadius: 18,

        marginBottom: 16,
    },

    eventTitle: {

        color: "white",

        fontSize: 22,

        fontWeight: "800",
    },

    eventDate: {

        color: "#999",

        marginTop: 10,
    },

    attendeesText: {

        color: "#00ffcc",

        marginTop: 10,

        fontWeight: "700",
    },

    joinButton: {

        marginTop: 18,

        paddingVertical: 16,

        borderRadius: 16,

        alignItems:
            "center",
    },

    joinButtonText: {

        color: "white",

        fontWeight: "800",

        fontSize: 16,
    },
});