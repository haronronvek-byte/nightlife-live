import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    ImageBackground,
    Pressable,
    FlatList,
    Image,
    ActivityIndicator,
} from "react-native";

import {
    useEffect,
    useState,
} from "react";

import { LinearGradient }
    from "expo-linear-gradient";

import { useRouter }
    from "expo-router";

import {
    getFeaturedVenues,
} from "@/src/services/venueService";

import {
    getFeaturedEvents,
} from "@/src/services/eventService";

export default function HomeScreen() {

    const router =
        useRouter();

    const [venues, setVenues] =
        useState<any[]>([]);

    const [events, setEvents] =
        useState<any[]>([]);

    const [loading, setLoading] =
        useState(true);

    /* 🔥 LOAD */

    useEffect(() => {

        loadData();

    }, []);

    const loadData =
        async () => {

            try {

                const [
                    featuredVenues,
                    featuredEvents,
                ] = await Promise.all([
                    getFeaturedVenues(),
                    getFeaturedEvents(),
                ]);

                setVenues(
                    featuredVenues
                );

                setEvents(
                    featuredEvents
                );

            } catch (e) {

                console.log(e);

            } finally {

                setLoading(false);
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
                    size="large"
                    color="#00d4ff"
                />

            </View>
        );
    }

    return (

        <View style={styles.container}>

            <ScrollView
                showsVerticalScrollIndicator={
                    false
                }

                contentContainerStyle={{
                    paddingBottom: 140,
                }}
            >

                {/* 🌃 HERO */}

                <ImageBackground
                    source={{
                        uri:
                            "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1600&auto=format&fit=crop",
                    }}

                    style={styles.hero}
                >

                    <LinearGradient
                        colors={[
                            "transparent",
                            "rgba(0,0,0,0.96)",
                        ]}

                        style={
                            styles.heroOverlay
                        }
                    >

                        <Text
                            style={
                                styles.logo
                            }
                        >
                            NIGHTLIFE 🍸
                        </Text>

                        <Text
                            style={
                                styles.heroTitle
                            }
                        >
                            Bournemouth{"\n"}
                            After Dark
                        </Text>

                        <Text
                            style={
                                styles.heroSubtitle
                            }
                        >
                            Discover nightlife,
                            events, venues and
                            people out tonight.
                        </Text>

                        <View
                            style={{
                                flexDirection:
                                    "row",

                                gap: 12,

                                marginTop:
                                    10,
                            }}
                        >

                            <Pressable
                                style={
                                    styles.heroButton
                                }

                                onPress={() =>
                                    router.push(
                                        "/map"
                                    )
                                }
                            >

                                <Text
                                    style={
                                        styles.heroButtonText
                                    }
                                >
                                    Explore Map
                                </Text>

                            </Pressable>

                            <Pressable
                                style={
                                    styles.secondaryHeroButton
                                }

                                onPress={() =>
                                    router.push(
                                        "/events"
                                    )
                                }
                            >

                                <Text
                                    style={
                                        styles.secondaryHeroButtonText
                                    }
                                >
                                    Tonight
                                </Text>

                            </Pressable>

                        </View>

                    </LinearGradient>

                </ImageBackground>

                {/* 🔥 LIVE STATUS */}

                <View
                    style={
                        styles.section
                    }
                >

                    <View
                        style={
                            styles.statusCard
                        }
                    >

                        <Text
                            style={
                                styles.statusTitle
                            }
                        >
                            🌙 Tonight's Energy
                        </Text>

                        <Text
                            style={
                                styles.statusBig
                            }
                        >
                            BUSY
                        </Text>

                        <Text
                            style={
                                styles.statusText
                            }
                        >
                            {venues.length} live venues
                            • {events.length} featured events
                        </Text>

                    </View>

                </View>

                {/* 🎉 FEATURED EVENTS */}

                <View
                    style={
                        styles.section
                    }
                >

                    <View
                        style={
                            styles.rowHeader
                        }
                    >

                        <Text
                            style={
                                styles.sectionTitle
                            }
                        >
                            🔥 Trending Tonight
                        </Text>

                        <Pressable
                            onPress={() =>
                                router.push(
                                    "/events"
                                )
                            }
                        >

                            <Text
                                style={
                                    styles.seeAll
                                }
                            >
                                See All
                            </Text>

                        </Pressable>

                    </View>

                    <FlatList
                        horizontal

                        data={events}

                        keyExtractor={(
                            item
                        ) => item.id}

                        showsHorizontalScrollIndicator={
                            false
                        }

                        renderItem={({ item }) => (

                            <Pressable
                                onPress={() =>
                                    router.push({
                                        pathname:
                                            "/events/[eventId]",

                                        params:
                                        {
                                            eventId:
                                                item.id,
                                        },
                                    })
                                }

                                style={
                                    styles.eventCard
                                }
                            >

                                <Image
                                    source={{
                                        uri:
                                            item.image ||
                                            "https://picsum.photos/700",
                                    }}

                                    style={
                                        styles.eventImage
                                    }
                                />

                                <View
                                    style={{
                                        padding:
                                            16,
                                    }}
                                >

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
                                                styles.eventMeta
                                            }
                                        >
                                            📅 {
                                                item.date
                                            }
                                        </Text>
                                    )}

                                    {!!item.price && (

                                        <Text
                                            style={
                                                styles.eventPrice
                                            }
                                        >
                                            £{
                                                item.price
                                            }
                                        </Text>
                                    )}

                                </View>

                            </Pressable>
                        )}
                    />

                </View>

                {/* 🏙️ FEATURED VENUES */}

                <View
                    style={
                        styles.section
                    }
                >

                    <View
                        style={
                            styles.rowHeader
                        }
                    >

                        <Text
                            style={
                                styles.sectionTitle
                            }
                        >
                            🍸 Featured Venues
                        </Text>

                        <Pressable
                            onPress={() =>
                                router.push(
                                    "/map"
                                )
                            }
                        >

                            <Text
                                style={
                                    styles.seeAll
                                }
                            >
                                Open Map
                            </Text>

                        </Pressable>

                    </View>

                    {venues.map((venue) => (

                        <Pressable
                            key={venue.id}

                            onPress={() =>
                                router.push({
                                    pathname:
                                        "/venue/[venueId]",

                                    params:
                                    {
                                        venueId:
                                            venue.id,
                                    },
                                })
                            }

                            style={
                                styles.venueCard
                            }
                        >

                            <Image
                                source={{
                                    uri:
                                        venue.image ||
                                        "https://picsum.photos/900",
                                }}

                                style={
                                    styles.venueImage
                                }
                            />

                            <LinearGradient
                                colors={[
                                    "transparent",
                                    "rgba(0,0,0,0.95)",
                                ]}

                                style={
                                    styles.venueOverlay
                                }
                            >

                                <View
                                    style={{
                                        flexDirection:
                                            "row",

                                        alignItems:
                                            "center",
                                    }}
                                >

                                    <Text
                                        style={
                                            styles.venueTitle
                                        }
                                    >
                                        {
                                            venue.name
                                        }
                                    </Text>

                                    {venue.verified && (

                                        <Text
                                            style={{
                                                marginLeft:
                                                    8,

                                                color:
                                                    "#00d4ff",

                                                fontWeight:
                                                    "800",
                                            }}
                                        >
                                            ✓
                                        </Text>
                                    )}

                                </View>

                                {!!venue.city && (

                                    <Text
                                        style={
                                            styles.venueMeta
                                        }
                                    >
                                        📍 {
                                            venue.city
                                        }
                                    </Text>
                                )}

                            </LinearGradient>

                        </Pressable>
                    ))}

                </View>

                {/* 🎧 CATEGORIES */}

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
                        🎧 Explore Vibes
                    </Text>

                    <View
                        style={
                            styles.categoryWrap
                        }
                    >

                        {[
                            "Afrobeats",
                            "House",
                            "Techno",
                            "Student",
                            "Cocktails",
                            "VIP",
                            "Rooftop",
                            "Live DJs",
                        ].map(
                            (
                                item
                            ) => (

                                <Pressable
                                    key={
                                        item
                                    }

                                    style={
                                        styles.categoryChip
                                    }
                                >

                                    <Text
                                        style={
                                            styles.categoryText
                                        }
                                    >
                                        {
                                            item
                                        }
                                    </Text>

                                </Pressable>
                            )
                        )}

                    </View>

                </View>

                {/* ✨ QUICK ACTIONS */}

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
                        ✨ Quick Actions
                    </Text>

                    <View
                        style={
                            styles.grid
                        }
                    >

                        <Pressable
                            style={
                                styles.actionCard
                            }

                            onPress={() =>
                                router.push(
                                    "/map"
                                )
                            }
                        >

                            <Text
                                style={
                                    styles.actionEmoji
                                }
                            >
                                🗺️
                            </Text>

                            <Text
                                style={
                                    styles.actionText
                                }
                            >
                                Venues
                            </Text>

                        </Pressable>

                        <Pressable
                            style={
                                styles.actionCard
                            }

                            onPress={() =>
                                router.push(
                                    "/events"
                                )
                            }
                        >

                            <Text
                                style={
                                    styles.actionEmoji
                                }
                            >
                                🎉
                            </Text>

                            <Text
                                style={
                                    styles.actionText
                                }
                            >
                                Events
                            </Text>

                        </Pressable>

                        <Pressable
                            style={
                                styles.actionCard
                            }

                            onPress={() =>
                                router.push(
                                    "/discover/swipe"
                                )
                            }
                        >

                            <Text
                                style={
                                    styles.actionEmoji
                                }
                            >
                                ❤️
                            </Text>

                            <Text
                                style={
                                    styles.actionText
                                }
                            >
                                Social
                            </Text>

                        </Pressable>

                        <Pressable
                            style={
                                styles.actionCard
                            }

                            onPress={() =>
                                router.push(
                                    "/profile/tickets"
                                )
                            }
                        >

                            <Text
                                style={
                                    styles.actionEmoji
                                }
                            >
                                🎟️
                            </Text>

                            <Text
                                style={
                                    styles.actionText
                                }
                            >
                                Tickets
                            </Text>

                        </Pressable>

                    </View>

                </View>

            </ScrollView>

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor:
            "#000",
    },

    hero: {
        height: 540,
        justifyContent:
            "flex-end",
    },

    heroOverlay: {
        padding: 24,
        paddingBottom: 50,
    },

    logo: {
        color: "#00d4ff",
        fontSize: 18,
        fontWeight: "700",
        marginBottom: 18,
        letterSpacing: 2,
    },

    heroTitle: {
        color: "white",
        fontSize: 50,
        fontWeight: "bold",
        lineHeight: 58,
    },

    heroSubtitle: {
        color: "#ccc",
        fontSize: 18,
        lineHeight: 28,
        marginTop: 18,
    },

    heroButton: {
        flex: 1,
        backgroundColor:
            "#00d4ff",
        paddingVertical: 18,
        borderRadius: 22,
        alignItems: "center",
    },

    secondaryHeroButton: {
        flex: 1,
        backgroundColor:
            "#111",
        paddingVertical: 18,
        borderRadius: 22,
        alignItems: "center",
    },

    heroButtonText: {
        color: "#000",
        fontSize: 17,
        fontWeight: "800",
    },

    secondaryHeroButtonText: {
        color: "white",
        fontSize: 17,
        fontWeight: "800",
    },

    section: {
        marginTop: 34,
        paddingHorizontal: 20,
    },

    rowHeader: {
        flexDirection: "row",
        justifyContent:
            "space-between",
        alignItems: "center",
        marginBottom: 18,
    },

    sectionTitle: {
        color: "white",
        fontSize: 28,
        fontWeight: "800",
    },

    seeAll: {
        color: "#00d4ff",
        fontWeight: "700",
    },

    statusCard: {
        backgroundColor:
            "#0f1720",
        borderRadius: 30,
        padding: 28,
    },

    statusTitle: {
        color: "#00d4ff",
        fontSize: 18,
        marginBottom: 14,
    },

    statusBig: {
        color: "white",
        fontSize: 48,
        fontWeight: "bold",
    },

    statusText: {
        color: "#888",
        fontSize: 16,
        lineHeight: 24,
        marginTop: 12,
    },

    eventCard: {
        width: 300,
        backgroundColor:
            "#111",
        borderRadius: 28,
        overflow: "hidden",
        marginRight: 18,
    },

    eventImage: {
        width: "100%",
        height: 220,
    },

    eventTitle: {
        color: "white",
        fontSize: 22,
        fontWeight: "800",
    },

    eventMeta: {
        color: "#888",
        marginTop: 10,
    },

    eventPrice: {
        color: "#00ffcc",
        marginTop: 12,
        fontWeight: "700",
    },

    venueCard: {
        height: 260,
        borderRadius: 30,
        overflow: "hidden",
        marginBottom: 20,
    },

    venueImage: {
        width: "100%",
        height: "100%",
        position: "absolute",
    },

    venueOverlay: {
        flex: 1,
        justifyContent: "flex-end",
        padding: 22,
    },

    venueTitle: {
        color: "white",
        fontSize: 30,
        fontWeight: "800",
    },

    venueMeta: {
        color: "#ccc",
        marginTop: 10,
        fontSize: 16,
    },

    categoryWrap: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
    },

    categoryChip: {
        backgroundColor:
            "#111",
        paddingVertical: 12,
        paddingHorizontal: 18,
        borderRadius: 999,
    },

    categoryText: {
        color: "#00d4ff",
        fontWeight: "700",
    },

    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent:
            "space-between",
    },

    actionCard: {
        width: "48%",
        backgroundColor:
            "#111",
        borderRadius: 24,
        paddingVertical: 32,
        alignItems: "center",
        marginBottom: 16,
    },

    actionEmoji: {
        fontSize: 36,
        marginBottom: 12,
    },

    actionText: {
        color: "white",
        fontSize: 18,
        fontWeight: "700",
    },
});