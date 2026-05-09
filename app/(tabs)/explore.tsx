import {
    View,
    Text,
    StyleSheet,
    ImageBackground,
    Pressable,
    ScrollView,
    Image,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";

import { useRouter } from "expo-router";

export default function ExploreScreen() {

    const router = useRouter();

    return (
        <ImageBackground
            source={{
                uri: "https://images.unsplash.com/photo-1571266028243-d220c9f7b4b4?q=80&w=1600&auto=format&fit=crop",
            }}
            style={styles.background}
        >

            {/* DARK OVERLAY */}
            <LinearGradient
                colors={[
                    "rgba(0,0,0,0.55)",
                    "rgba(0,0,0,0.96)",
                ]}
                style={styles.overlay}
            >

                <ScrollView
                    contentContainerStyle={{
                        padding: 24,
                        paddingTop: 90,
                        paddingBottom: 160,
                    }}
                    showsVerticalScrollIndicator={false}
                >

                    {/* HERO */}
                    <View style={styles.hero}>

                        <Text style={styles.title}>
                            Discover{"\n"}Tonight ✨
                        </Text>

                        <Text style={styles.subtitle}>
                            Explore the hottest venues,
                            events, and people around you.
                        </Text>

                    </View>

                    {/* 🔥 MEET PEOPLE */}
                    <Pressable
                        style={styles.heroCard}
                        onPress={() =>
                            router.push("/discover/swipe")
                        }
                    >

                        <LinearGradient
                            colors={[
                                "#1d0036",
                                "#12001f",
                            ]}
                            style={styles.heroGradient}
                        >

                            <Text style={styles.heroEmoji}>
                                🔥
                            </Text>

                            <Text style={styles.heroCardTitle}>
                                Meet People
                            </Text>

                            <Text style={styles.heroCardText}>
                                Swipe through nightlife profiles
                                and connect instantly.
                            </Text>

                        </LinearGradient>

                    </Pressable>

                    {/* 🏙️ TRENDING TONIGHT */}
                    <View style={styles.section}>

                        <Text style={styles.sectionTitle}>
                            Trending Tonight
                        </Text>

                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                        >

                            {/* CARD */}
                            <Pressable
                                style={styles.venueCard}
                                onPress={() =>
                                    router.push("/map")
                                }
                            >

                                <Image
                                    source={{
                                        uri: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1200&auto=format&fit=crop",
                                    }}
                                    style={styles.venueImage}
                                />

                                <LinearGradient
                                    colors={[
                                        "transparent",
                                        "rgba(0,0,0,0.9)",
                                    ]}
                                    style={styles.venueOverlay}
                                >

                                    <Text style={styles.venueName}>
                                        Halo Club
                                    </Text>

                                    <Text style={styles.venueMeta}>
                                        Packed 🔥
                                    </Text>

                                </LinearGradient>

                            </Pressable>

                            {/* CARD */}
                            <Pressable
                                style={styles.venueCard}
                                onPress={() =>
                                    router.push("/map")
                                }
                            >

                                <Image
                                    source={{
                                        uri: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=1200&auto=format&fit=crop",
                                    }}
                                    style={styles.venueImage}
                                />

                                <LinearGradient
                                    colors={[
                                        "transparent",
                                        "rgba(0,0,0,0.9)",
                                    ]}
                                    style={styles.venueOverlay}
                                >

                                    <Text style={styles.venueName}>
                                        Soho Lounge
                                    </Text>

                                    <Text style={styles.venueMeta}>
                                        Live Music 🎵
                                    </Text>

                                </LinearGradient>

                            </Pressable>

                        </ScrollView>

                    </View>

                    {/* FEATURE CARDS */}

                    {/* 🗺️ MAP */}
                    <Pressable
                        style={styles.card}
                        onPress={() =>
                            router.push("/map")
                        }
                    >

                        <Text style={styles.cardEmoji}>
                            🗺️
                        </Text>

                        <View style={{ flex: 1 }}>

                            <Text style={styles.cardTitle}>
                                Live Venue Map
                            </Text>

                            <Text style={styles.cardText}>
                                See where nightlife is active
                                right now.
                            </Text>

                        </View>

                    </Pressable>

                    {/* 🎉 EVENTS */}
                    <Pressable
                        style={styles.card}
                        onPress={() =>
                            router.push("/")
                        }
                    >

                        <Text style={styles.cardEmoji}>
                            🎉
                        </Text>

                        <View style={{ flex: 1 }}>

                            <Text style={styles.cardTitle}>
                                Trending Events
                            </Text>

                            <Text style={styles.cardText}>
                                Find the biggest parties
                                happening tonight.
                            </Text>

                        </View>

                    </Pressable>

                    {/* 🎟️ TICKETS */}
                    <Pressable
                        style={styles.card}
                        onPress={() =>
                            router.push("/profile/tickets")
                        }
                    >

                        <Text style={styles.cardEmoji}>
                            🎟️
                        </Text>

                        <View style={{ flex: 1 }}>

                            <Text style={styles.cardTitle}>
                                Instant Tickets
                            </Text>

                            <Text style={styles.cardText}>
                                Book events faster than
                                traditional ticket platforms.
                            </Text>

                        </View>

                    </Pressable>

                    {/* 🚀 CTA */}
                    <Pressable
                        style={styles.button}
                        onPress={() =>
                            router.push("/map")
                        }
                    >

                        <Text style={styles.buttonText}>
                            Start Exploring
                        </Text>

                    </Pressable>

                </ScrollView>

            </LinearGradient>

        </ImageBackground>
    );
}

const styles = StyleSheet.create({

    background: {
        flex: 1,
        backgroundColor: "#000",
    },

    overlay: {
        flex: 1,
    },

    hero: {
        marginBottom: 36,
    },

    title: {
        color: "white",
        fontSize: 50,
        fontWeight: "bold",
        lineHeight: 58,
    },

    subtitle: {
        color: "#aaa",
        fontSize: 18,
        marginTop: 18,
        lineHeight: 28,
    },

    /* 🔥 HERO CARD */

    heroCard: {
        borderRadius: 32,
        overflow: "hidden",
        marginBottom: 34,
    },

    heroGradient: {
        padding: 28,
    },

    heroEmoji: {
        fontSize: 42,
        marginBottom: 18,
    },

    heroCardTitle: {
        color: "white",
        fontSize: 30,
        fontWeight: "bold",
    },

    heroCardText: {
        color: "#bbb",
        marginTop: 10,
        lineHeight: 24,
        fontSize: 16,
    },

    /* 🏙️ SECTION */

    section: {
        marginBottom: 34,
    },

    sectionTitle: {
        color: "white",
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 18,
    },

    venueCard: {
        width: 250,
        height: 320,

        borderRadius: 30,

        overflow: "hidden",

        marginRight: 18,

        backgroundColor: "#111",
    },

    venueImage: {
        width: "100%",
        height: "100%",
        position: "absolute",
    },

    venueOverlay: {
        flex: 1,
        justifyContent: "flex-end",
        padding: 20,
    },

    venueName: {
        color: "white",
        fontSize: 26,
        fontWeight: "bold",
    },

    venueMeta: {
        color: "#00d4ff",
        marginTop: 6,
        fontSize: 15,
        fontWeight: "600",
    },

    /* 🎴 SMALL CARDS */

    card: {
        backgroundColor: "rgba(255,255,255,0.08)",
        borderRadius: 24,
        padding: 22,
        marginBottom: 18,

        flexDirection: "row",
        alignItems: "center",

        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.08)",
    },

    cardEmoji: {
        fontSize: 34,
        marginRight: 18,
    },

    cardTitle: {
        color: "white",
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 6,
    },

    cardText: {
        color: "#999",
        fontSize: 15,
        lineHeight: 22,
    },

    /* 🚀 CTA */

    button: {
        backgroundColor: "#00d4ff",

        paddingVertical: 18,

        borderRadius: 22,

        alignItems: "center",

        marginTop: 12,

        shadowColor: "#00d4ff",
        shadowOpacity: 0.5,
        shadowRadius: 20,

        elevation: 10,
    },

    buttonText: {
        color: "#000",
        fontSize: 18,
        fontWeight: "bold",
    },
});