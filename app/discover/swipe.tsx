import { useEffect, useState } from "react";

import {
    View,
    Text,
    Pressable,
    Alert,
    Image,
    Dimensions,
    ActivityIndicator,
    Animated,
    PanResponder,
} from "react-native";

import {
    LinearGradient,
} from "expo-linear-gradient";

import {
    collection,
    onSnapshot,
} from "firebase/firestore";

import * as Location from "expo-location";

import {
    useRouter,
} from "expo-router";

import { db } from "@/src/services/firebase";

import { useAuth } from "@/src/context/AuthContext";

import {
    sendInteraction,
} from "@/src/services/interactionService";

const { width } = Dimensions.get("window");

export default function SwipeScreen() {

    const { user } = useAuth();

    const router = useRouter();

    const [people, setPeople] =
        useState<any[]>([]);

    const [current, setCurrent] =
        useState(0);

    const [loading, setLoading] =
        useState(false);

    const [userLocation,
        setUserLocation] =
        useState<any>(null);

    /* 🎴 SWIPE ANIMATION */
    const position =
        useState(
            new Animated.ValueXY()
        )[0];

    const rotate =
        position.x.interpolate({
            inputRange: [-200, 0, 200],

            outputRange: [
                "-12deg",
                "0deg",
                "12deg",
            ],

            extrapolate: "clamp",
        });

    const likeOpacity =
        position.x.interpolate({
            inputRange: [0, 120],

            outputRange: [0, 1],

            extrapolate: "clamp",
        });

    const nopeOpacity =
        position.x.interpolate({
            inputRange: [-120, 0],

            outputRange: [1, 0],

            extrapolate: "clamp",
        });

    /* 📍 GET USER LOCATION */
    useEffect(() => {

        getLocation();

    }, []);

    const getLocation = async () => {

        const { status } =
            await Location.requestForegroundPermissionsAsync();

        if (status !== "granted") return;

        const location =
            await Location.getCurrentPositionAsync({});

        setUserLocation({
            lat:
                location.coords.latitude,

            lng:
                location.coords.longitude,
        });
    };

    /* 📏 DISTANCE */
    const getDistanceKm = (
        lat1: number,
        lon1: number,
        lat2: number,
        lon2: number
    ) => {

        const R = 6371;

        const dLat =
            ((lat2 - lat1) *
                Math.PI) / 180;

        const dLon =
            ((lon2 - lon1) *
                Math.PI) / 180;

        const a =
            Math.sin(dLat / 2) *
            Math.sin(dLat / 2) +

            Math.cos(
                (lat1 * Math.PI) / 180
            ) *

            Math.cos(
                (lat2 * Math.PI) / 180
            ) *

            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);

        const c =
            2 *
            Math.atan2(
                Math.sqrt(a),
                Math.sqrt(1 - a)
            );

        return R * c;
    };

    /* 👥 LOAD USERS */
    useEffect(() => {

        if (!userLocation || !user)
            return;

        const unsubscribe =
            onSnapshot(
                collection(db, "users"),
                (snapshot) => {

                    const loaded =
                        snapshot.docs
                            .map((docSnap) => {

                                const data =
                                    docSnap.data();

                                const distance =
                                    data.location
                                        ? getDistanceKm(
                                            userLocation.lat,
                                            userLocation.lng,

                                            data.location.lat,
                                            data.location.lng
                                        )
                                        : 999;

                                return {
                                    id: docSnap.id,
                                    ...data,

                                    distance,

                                    isFriend:
                                        data.friends?.includes(
                                            user.uid
                                        ) || false,
                                };
                            })

                            .filter(
                                (u: any) =>
                                    u.id !== user.uid
                            )

                            .filter(
                                (u: any) =>
                                    u.distance <= 2
                            )

                            .sort(
                                (a: any, b: any) =>
                                    a.distance -
                                    b.distance
                            );

                    setPeople(loaded);
                }
            );

        return unsubscribe;

    }, [userLocation, user]);

    /* 🔥 SWIPE ACTION */
    const handleSwipe = async (
        type:
            | "hi"
            | "shots"
            | "friend"
    ) => {

        if (loading) return;

        const target =
            people[current];

        if (!target || !user)
            return;

        try {

            setLoading(true);

            const result:
                {
                    match: boolean;
                    chatId?: string;
                } =
                await sendInteraction(
                    user.uid,
                    target.id,
                    target.venueId ||
                    "nearby",
                    type
                );

            if (
                result.match &&
                result.chatId
            ) {

                Alert.alert(
                    "🔥 Match!",
                    "You can now chat!",
                    [
                        {
                            text: "Open Chat",

                            onPress: () => {

                                router.push({
                                    pathname:
                                        "/chat/[chatId]",

                                    params: {
                                        chatId:
                                            result.chatId as string,
                                    },
                                });
                            },
                        },

                        {
                            text: "Later",
                            style: "cancel",
                        },
                    ]
                );
            }

            setCurrent(
                (prev) => prev + 1
            );

        } catch (error) {

            console.log(
                "Swipe error:",
                error
            );

        } finally {

            setLoading(false);
        }
    };

    /* ❌ SKIP */
    const skipPerson = () => {

        Animated.spring(
            position,
            {
                toValue: {
                    x: -width,
                    y: 0,
                },

                useNativeDriver:
                    false,
            }
        ).start(() => {

            setCurrent(
                (prev) => prev + 1
            );

            position.setValue({
                x: 0,
                y: 0,
            });
        });
    };

    /* 💙 MATCH SWIPE */
    const matchPerson = () => {

        Animated.spring(
            position,
            {
                toValue: {
                    x: width,
                    y: 0,
                },

                useNativeDriver:
                    false,
            }
        ).start(() => {

            handleSwipe("friend");

            position.setValue({
                x: 0,
                y: 0,
            });
        });
    };

    /* 👆 GESTURES */
    const panResponder =
        PanResponder.create({

            onMoveShouldSetPanResponder:
                () => true,

            onPanResponderMove:
                (_, gesture) => {

                    position.setValue({
                        x: gesture.dx,
                        y: gesture.dy,
                    });
                },

            onPanResponderRelease:
                (_, gesture) => {

                    if (gesture.dx > 140) {

                        matchPerson();

                    } else if (
                        gesture.dx < -140
                    ) {

                        skipPerson();

                    } else {

                        Animated.spring(
                            position,
                            {
                                toValue: {
                                    x: 0,
                                    y: 0,
                                },

                                friction: 5,

                                useNativeDriver:
                                    false,
                            }
                        ).start();
                    }
                },
        });

    /* ⏳ LOADING */
    if (!userLocation) {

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

                <Text
                    style={{
                        color: "white",
                        marginTop: 20,
                    }}
                >
                    Getting your location...
                </Text>

            </View>
        );
    }

    /* 😴 EMPTY */
    if (!people[current]) {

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

                    padding: 30,
                }}
            >

                <Text
                    style={{
                        color: "white",
                        fontSize: 26,
                        fontWeight:
                            "bold",
                    }}
                >
                    Nobody Nearby 😴
                </Text>

                <Text
                    style={{
                        color: "#777",
                        marginTop: 14,
                        textAlign:
                            "center",
                        lineHeight: 24,
                    }}
                >
                    No nightlife users within
                    2km right now.
                </Text>

            </View>
        );
    }

    const person =
        people[current];

    const distance =
        person.distance?.toFixed(1);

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

                paddingHorizontal: 20,
            }}
        >

            {/* BACK CARD */}
            {people[current + 1] && (

                <Animated.View
                    style={{
                        position: "absolute",

                        top: 95,

                        width: width - 60,

                        height: 560,

                        backgroundColor:
                            "#111",

                        borderRadius: 34,

                        opacity: 0.35,

                        transform: [
                            {
                                scale: 0.94,
                            },
                        ],
                    }}
                />
            )}

            {/* MAIN CARD */}
            <Animated.View
                {...panResponder.panHandlers}
                style={{
                    width: width - 40,

                    height: 580,

                    borderRadius: 34,

                    overflow: "hidden",

                    shadowColor:
                        "#00d4ff",

                    shadowOpacity: 0.3,

                    shadowRadius: 30,

                    elevation: 18,

                    transform: [
                        {
                            translateX:
                                position.x,
                        },
                        {
                            translateY:
                                position.y,
                        },
                        {
                            rotate,
                        },
                    ],
                }}
            >

                {/* 💙 MATCH */}
                <Animated.View
                    style={{
                        position: "absolute",

                        top: 70,
                        left: 30,

                        zIndex: 10,

                        opacity:
                            likeOpacity,

                        borderWidth: 3,

                        borderColor:
                            "#00d4ff",

                        borderRadius: 18,

                        paddingHorizontal: 20,
                        paddingVertical: 10,

                        transform: [
                            {
                                rotate:
                                    "-12deg",
                            },
                        ],
                    }}
                >

                    <Text
                        style={{
                            color: "#00d4ff",

                            fontSize: 34,

                            fontWeight:
                                "bold",
                        }}
                    >
                        MATCH
                    </Text>

                </Animated.View>

                {/* ❌ SKIP */}
                <Animated.View
                    style={{
                        position: "absolute",

                        top: 70,
                        right: 30,

                        zIndex: 10,

                        opacity:
                            nopeOpacity,

                        borderWidth: 3,

                        borderColor:
                            "#ff0066",

                        borderRadius: 18,

                        paddingHorizontal: 20,
                        paddingVertical: 10,

                        transform: [
                            {
                                rotate: "12deg",
                            },
                        ],
                    }}
                >

                    <Text
                        style={{
                            color: "#ff0066",

                            fontSize: 34,

                            fontWeight:
                                "bold",
                        }}
                    >
                        SKIP
                    </Text>

                </Animated.View>

                {/* IMAGE */}
                <Image
                    source={{
                        uri:
                            person.profileImage ||
                            "https://picsum.photos/600",
                    }}
                    style={{
                        width: "100%",
                        height: "100%",
                        position: "absolute",
                    }}
                />

                {/* OVERLAY */}
                <LinearGradient
                    colors={[
                        "transparent",
                        "rgba(0,0,0,0.96)",
                    ]}
                    style={{
                        flex: 1,

                        justifyContent:
                            "flex-end",

                        padding: 26,
                    }}
                >

                    <Text
                        style={{
                            color: "white",

                            fontSize: 38,

                            fontWeight:
                                "bold",
                        }}
                    >
                        {person.name ||
                            "Nightlife User"}
                    </Text>

                    <Text
                        style={{
                            color: "#00d4ff",

                            marginTop: 8,

                            fontSize: 17,

                            fontWeight:
                                "700",
                        }}
                    >
                        @{person.username}
                    </Text>

                    {person.isFriend && (

                        <View
                            style={{
                                marginTop: 14,

                                backgroundColor:
                                    "rgba(0,212,255,0.18)",

                                paddingHorizontal: 14,
                                paddingVertical: 8,

                                borderRadius: 999,

                                alignSelf: "flex-start",

                                borderWidth: 1,

                                borderColor:
                                    "rgba(0,212,255,0.35)",
                            }}
                        >

                            <Text
                                style={{
                                    color: "#00d4ff",

                                    fontWeight:
                                        "700",

                                    fontSize: 13,
                                }}
                            >
                                Already Friends ✓
                            </Text>

                        </View>
                    )}

                    <Text
                        style={{
                            color: "#ddd",

                            marginTop: 14,

                            fontSize: 16,
                        }}
                    >
                        📍 {distance} km away
                    </Text>

                    {!!person.bio && (

                        <Text
                            style={{
                                color:
                                    "#ccc",

                                marginTop: 16,

                                lineHeight: 24,

                                fontSize: 15,
                            }}
                        >
                            {person.bio}
                        </Text>
                    )}

                </LinearGradient>

            </Animated.View>

            {/* ACTIONS */}
            <View
                style={{
                    flexDirection: "row",

                    marginTop: 28,

                    gap: 18,
                }}
            >

                {/* ❌ SKIP */}
                <Pressable
                    onPress={skipPerson}
                    style={{
                        width: 74,
                        height: 74,

                        borderRadius: 37,

                        backgroundColor:
                            "#1a1a1a",

                        justifyContent:
                            "center",

                        alignItems:
                            "center",

                        borderWidth: 1,

                        borderColor:
                            "#333",
                    }}
                >

                    <Text
                        style={{
                            color: "#ff0066",

                            fontSize: 32,

                            fontWeight:
                                "bold",
                        }}
                    >
                        ✕
                    </Text>

                </Pressable>

                {/* 👋 */}
                <Pressable
                    disabled={loading}
                    onPress={() =>
                        handleSwipe("hi")
                    }
                    style={{
                        width: 74,
                        height: 74,

                        borderRadius: 37,

                        backgroundColor:
                            "#00d4ff",

                        justifyContent:
                            "center",

                        alignItems:
                            "center",
                    }}
                >

                    <Text
                        style={{
                            fontSize: 28,
                        }}
                    >
                        👋
                    </Text>

                </Pressable>

                {/* 🥃 */}
                <Pressable
                    disabled={loading}
                    onPress={() =>
                        handleSwipe("shots")
                    }
                    style={{
                        width: 74,
                        height: 74,

                        borderRadius: 37,

                        backgroundColor:
                            "#ff007a",

                        justifyContent:
                            "center",

                        alignItems:
                            "center",
                    }}
                >

                    <Text
                        style={{
                            fontSize: 28,
                        }}
                    >
                        🥃
                    </Text>

                </Pressable>

                {/* ❤️ */}
                <Pressable
                    disabled={loading}
                    onPress={matchPerson}
                    style={{
                        width: 74,
                        height: 74,

                        borderRadius: 37,

                        backgroundColor:
                            "#7c4dff",

                        justifyContent:
                            "center",

                        alignItems:
                            "center",

                        shadowColor:
                            "#7c4dff",

                        shadowOpacity: 0.4,

                        shadowRadius: 16,
                    }}
                >

                    <Text
                        style={{
                            fontSize: 28,
                        }}
                    >
                        ❤️
                    </Text>

                </Pressable>

            </View>

        </View>
    );
}