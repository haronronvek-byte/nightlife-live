/* 🔥 PREMIUM STABLE MAP SCREEN — FINAL STABLE VERSION */

import { useEffect, useState, useRef } from "react";

import {
    View,
    Text,
    TextInput,
    Pressable,
    Animated,
    Keyboard,
    Platform,
} from "react-native";

import MapView, {
    Marker,
    PROVIDER_GOOGLE,
} from "react-native-maps";

import * as Location from "expo-location";

import {
    MaterialCommunityIcons,
    Ionicons,
} from "@expo/vector-icons";

import {
    getVenues,
} from "../../src/services/venueService";

import {
    updatePresence,
    subscribeToPresence,
} from "../../src/services/presenceService";

import { useAuth } from "@/src/context/AuthContext";

import { useRouter } from "expo-router";

/* 📍 TYPES */

type UserLocation = {
    latitude: number;
    longitude: number;
};

type Venue = {
    id: string;

    name?: string;

    description?: string;

    image?: string;

    ownerId?: string;

    location?: {
        latitude: number;
        longitude: number;
    };

    [key: string]: any;
};

/* 🔥 CROWD */

const getCrowdLevel = (
    count: number
) => {

    if (count > 30) {
        return {
            label: "PACKED",
            color: "#ff2d55",
        };
    }

    if (count > 15) {
        return {
            label: "BUSY",
            color: "#ff9500",
        };
    }

    if (count > 5) {
        return {
            label: "LIVE",
            color: "#00d4ff",
        };
    }

    return {
        label: "QUIET",
        color: "#8e8e93",
    };
};

export default function MapScreen() {

    const router = useRouter();

    const { user } = useAuth();

    const mapRef =
        useRef<MapView | null>(null);

    const pulseAnim =
        useRef(
            new Animated.Value(1)
        ).current;

    const [mapReady,
        setMapReady] =
        useState(false);

    const [location, setLocation] =
        useState<UserLocation | null>(
            null
        );

    const [venues, setVenues] =
        useState<Venue[]>([]);

    const [search, setSearch] =
        useState("");

    const [selectedVenue,
        setSelectedVenue] =
        useState<Venue | null>(null);

    const [showSearchResults,
        setShowSearchResults] =
        useState(false);

    const [crowdMap, setCrowdMap] =
        useState<Record<string, number>>(
            {}
        );

    /* 🔥 PULSE */

    useEffect(() => {

        Animated.loop(
            Animated.sequence([
                Animated.timing(
                    pulseAnim,
                    {
                        toValue: 1.12,
                        duration: 1400,
                        useNativeDriver: true,
                    }
                ),

                Animated.timing(
                    pulseAnim,
                    {
                        toValue: 1,
                        duration: 1400,
                        useNativeDriver: true,
                    }
                ),
            ])
        ).start();

    }, []);

    /* 🔥 LOAD */

    useEffect(() => {

        getUserLocation();

        loadVenues();

    }, []);

    /* 🔥 AUTO FIT */

    useEffect(() => {

        if (
            !mapReady ||
            !mapRef.current ||
            !location ||
            venues.length === 0
        ) {
            return;
        }

        const coords = venues
            .filter(v => v.location)
            .map(v => ({
                latitude:
                    v.location!.latitude,

                longitude:
                    v.location!.longitude,
            }));

        coords.push({
            latitude: location.latitude,
            longitude: location.longitude,
        });

        setTimeout(() => {

            mapRef.current?.fitToCoordinates(
                coords,
                {
                    edgePadding: {
                        top: 220,
                        right: 80,
                        bottom: 220,
                        left: 80,
                    },

                    animated: true,
                }
            );

        }, 700);

    }, [
        mapReady,
        venues,
    ]);

    /* 🔥 LIVE PRESENCE */

    useEffect(() => {

        const unsubscribe =
            subscribeToPresence(
                (presenceData) => {

                    const counts:
                        Record<string, number> = {};

                    presenceData.forEach(
                        (p: any) => {

                            counts[p.venueId] =
                                (
                                    counts[
                                    p.venueId
                                    ] || 0
                                ) + 1;
                        }
                    );

                    setCrowdMap(counts);
                }
            );

        return unsubscribe;

    }, []);

    /* 📍 AUTO CHECK-IN */

    useEffect(() => {

        if (
            !location ||
            venues.length === 0 ||
            !user
        ) {
            return;
        }

        venues.forEach((venue) => {

            if (
                !venue.location
            ) {
                return;
            }

            if (
                isNearVenue(
                    location,
                    venue.location
                )
            ) {

                updatePresence(
                    user.uid,
                    venue.id
                );
            }
        });

    }, [
        location,
        venues,
    ]);

    /* 📍 LOCATION */

    const getUserLocation =
        async () => {

            const { status } =
                await Location.requestForegroundPermissionsAsync();

            if (
                status !== "granted"
            ) {
                return;
            }

            const loc =
                await Location.getCurrentPositionAsync({
                    accuracy:
                        Location.Accuracy.Balanced,
                });

            setLocation({
                latitude:
                    loc.coords.latitude,

                longitude:
                    loc.coords.longitude,
            });
        };

    /* 🏙️ LOAD VENUES */

    /* 🏙️ LOAD VENUES */

    const loadVenues =
        async () => {

            try {

                const data =
                    await getVenues();

                const cleanVenues =
                    data
                        .map((v: any) => {

                            /* 🔥 NEW FORMAT */

                            if (
                                v.latitude !== undefined &&
                                v.longitude !== undefined
                            ) {

                                return {
                                    ...v,

                                    location: {
                                        latitude:
                                            Number(
                                                v.latitude
                                            ),

                                        longitude:
                                            Number(
                                                v.longitude
                                            ),
                                    },
                                };
                            }

                            /* 🔥 OLD FIREBASE lat/lng */

                            if (
                                v.location?.lat !== undefined &&
                                v.location?.lng !== undefined
                            ) {

                                return {
                                    ...v,

                                    location: {
                                        latitude:
                                            Number(
                                                v.location.lat
                                            ),

                                        longitude:
                                            Number(
                                                v.location.lng
                                            ),
                                    },
                                };
                            }

                            /* ✅ OLD latitude/longitude */

                            if (
                                v.location?.latitude !== undefined &&
                                v.location?.longitude !== undefined
                            ) {

                                return {
                                    ...v,

                                    location: {
                                        latitude:
                                            Number(
                                                v.location.latitude
                                            ),

                                        longitude:
                                            Number(
                                                v.location.longitude
                                            ),
                                    },
                                };
                            }

                            return null;
                        })

                        .filter(Boolean);

                console.log(
                    "🔥 CLEAN VENUES:",
                    cleanVenues
                );

                setVenues(
                    cleanVenues as Venue[]
                );

            } catch (err) {

                console.log(
                    "❌ VENUE LOAD ERROR:",
                    err
                );
            }
        };

    /* 🔍 FILTER */

    const filteredVenues =
        venues.filter((v) =>
            v.name
                ?.toLowerCase()
                .includes(
                    search.toLowerCase()
                )
        );

    /* 📍 RESET */

    const resetMap =
        () => {

            Keyboard.dismiss();

            setSearch("");

            setSelectedVenue(null);

            setShowSearchResults(false);

            if (
                !mapRef.current ||
                !location
            ) {
                return;
            }

            mapRef.current.animateCamera(
                {
                    center: {
                        latitude:
                            location.latitude,

                        longitude:
                            location.longitude,
                    },

                    zoom: 13,
                },
                {
                    duration: 700,
                }
            );
        };

    /* 📍 MOVE TO VENUE */

    const moveToVenue =
        (venue: Venue) => {

            if (
                !venue.location ||
                !mapRef.current
            ) {
                return;
            }

            Keyboard.dismiss();

            setSearch(
                venue.name || ""
            );

            setSelectedVenue(venue);

            setShowSearchResults(false);

            mapRef.current.animateCamera(
                {
                    center: {
                        latitude:
                            venue.location.latitude,

                        longitude:
                            venue.location.longitude,
                    },

                    zoom: 17,
                },
                {
                    duration: 850,
                }
            );
        };

    if (!location) {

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
                    Loading nightlife radar...
                </Text>

            </View>
        );
    }

    return (
        <View
            style={{
                flex: 1,
                backgroundColor: "#000",
            }}
        >

            {/* 🔍 TOP */}

            <View
                style={{
                    position: "absolute",

                    top: 55,

                    left: 16,

                    right: 16,

                    zIndex: 999,
                }}
            >

                {/* SEARCH */}

                <View
                    style={{
                        flexDirection: "row",

                        alignItems: "center",

                        backgroundColor:
                            "#0a0a0a",

                        borderRadius: 20,

                        paddingHorizontal: 18,
                    }}
                >

                    <TextInput
                        placeholder="Search nightlife venues..."
                        placeholderTextColor="#666"

                        value={search}

                        autoCorrect={false}

                        autoCapitalize="none"

                        onFocus={() => {

                            setShowSearchResults(
                                true
                            );
                        }}

                        onChangeText={(text) => {

                            setSearch(text);

                            setShowSearchResults(
                                true
                            );
                        }}

                        style={{
                            flex: 1,

                            color: "white",

                            paddingVertical: 18,

                            fontSize: 17,
                        }}
                    />

                    {(search.length > 0 ||
                        selectedVenue) && (

                            <Pressable
                                onPress={
                                    resetMap
                                }
                            >

                                <Ionicons
                                    name="close-circle"
                                    size={24}
                                    color="#777"
                                />

                            </Pressable>
                        )}

                </View>

                {/* INFO */}

                <View
                    style={{
                        marginTop: 12,

                        flexDirection: "row",

                        justifyContent:
                            "space-between",
                    }}
                >

                    <Text
                        style={{
                            color: "#00d4ff",

                            fontWeight: "800",

                            fontSize: 13,

                            letterSpacing: 1.5,
                        }}
                    >
                        ⚡ {venues.length} LIVE VENUES
                    </Text>

                    <Text
                        style={{
                            color: "#666",

                            fontSize: 13,
                        }}
                    >
                        NIGHT RADAR
                    </Text>

                </View>

                {/* RESULTS */}

                {search.length > 0 &&
                    showSearchResults && (

                        <View
                            style={{
                                marginTop: 10,

                                backgroundColor:
                                    "#0a0a0a",

                                borderRadius: 22,

                                overflow: "hidden",
                            }}
                        >

                            {filteredVenues
                                .slice(0, 5)
                                .map((item) => {

                                    const crowd =
                                        crowdMap[item.id] || 0;

                                    const info =
                                        getCrowdLevel(crowd);

                                    return (

                                        <Pressable
                                            key={item.id}

                                            onPress={() =>
                                                moveToVenue(item)
                                            }

                                            style={{
                                                padding: 16,

                                                borderBottomWidth: 1,

                                                borderBottomColor:
                                                    "#181818",

                                                flexDirection: "row",

                                                alignItems: "center",

                                                justifyContent:
                                                    "space-between",
                                            }}
                                        >

                                            <View
                                                style={{
                                                    flexDirection: "row",

                                                    alignItems: "center",
                                                }}
                                            >

                                                <View
                                                    style={{
                                                        width: 12,
                                                        height: 12,

                                                        borderRadius: 999,

                                                        backgroundColor:
                                                            info.color,

                                                        marginRight: 12,
                                                    }}
                                                />

                                                <Text
                                                    style={{
                                                        color: "white",

                                                        fontSize: 16,

                                                        fontWeight:
                                                            "700",
                                                    }}
                                                >
                                                    {item.name}
                                                </Text>

                                            </View>

                                            <Text
                                                style={{
                                                    color:
                                                        info.color,

                                                    fontWeight:
                                                        "800",

                                                    fontSize: 12,
                                                }}
                                            >
                                                {info.label}
                                            </Text>

                                        </Pressable>
                                    );
                                })}

                        </View>
                    )}

            </View>

            {/* 🗺️ MAP */}

            <MapView
                ref={mapRef}

                provider={PROVIDER_GOOGLE}

                style={{
                    flex: 1,
                }}

                customMapStyle={
                    darkMapStyle
                }

                mapType="standard"

                cacheEnabled={
                    Platform.OS === "android"
                        ? false
                        : undefined
                }

                loadingEnabled

                loadingBackgroundColor="#000"

                loadingIndicatorColor="#00d4ff"

                toolbarEnabled={false}

                moveOnMarkerPress={false}

                showsCompass={false}

                showsTraffic={false}

                showsBuildings

                showsIndoors

                showsUserLocation

                showsMyLocationButton={false}

                liteMode={false}

                onMapReady={() => {
                    setMapReady(true);
                }}
            >

                {/* 🍷 VENUES */}

                {venues.map(
                    (venue) => {

                        if (
                            !venue.location
                        ) {
                            return null;
                        }

                        const crowd =
                            crowdMap[
                            venue.id
                            ] || 0;

                        const crowdInfo =
                            getCrowdLevel(
                                crowd
                            );

                        return (

                            <Marker
                                key={
                                    venue.id
                                }

                                tracksViewChanges={false}

                                coordinate={{
                                    latitude:
                                        venue.location
                                            .latitude,

                                    longitude:
                                        venue.location
                                            .longitude,
                                }}

                                anchor={{
                                    x: 0.5,
                                    y: 0.5,
                                }}

                                onPress={() => {

                                    setSelectedVenue(
                                        venue
                                    );

                                    Keyboard.dismiss();

                                    setShowSearchResults(
                                        false
                                    );
                                }}
                            >

                                <Animated.View
                                    style={{
                                        alignItems:
                                            "center",

                                        transform: [
                                            {
                                                scale:
                                                    pulseAnim,
                                            },
                                        ],
                                    }}
                                >

                                    {/* GLOW */}

                                    <View
                                        style={{
                                            position:
                                                "absolute",

                                            width:
                                                crowd > 30
                                                    ? 74
                                                    : crowd > 15
                                                        ? 58
                                                        : 46,

                                            height:
                                                crowd > 30
                                                    ? 74
                                                    : crowd > 15
                                                        ? 58
                                                        : 46,

                                            borderRadius:
                                                999,

                                            backgroundColor:
                                                crowdInfo.color,

                                            opacity: 0.18,
                                        }}
                                    />

                                    {/* PIN */}

                                    <View
                                        style={{
                                            width: 38,
                                            height: 38,

                                            borderRadius:
                                                999,

                                            justifyContent:
                                                "center",

                                            alignItems:
                                                "center",

                                            backgroundColor:
                                                "#050505",

                                            borderWidth: 1.5,

                                            borderColor:
                                                crowdInfo.color,
                                        }}
                                    >

                                        <MaterialCommunityIcons
                                            name="glass-cocktail"
                                            size={18}
                                            color={
                                                crowdInfo.color
                                            }
                                        />

                                    </View>

                                </Animated.View>

                            </Marker>
                        );
                    }
                )}

            </MapView>

            {/* 📍 POPUP */}

            {selectedVenue && (() => {

                const crowd =
                    crowdMap[
                    selectedVenue.id
                    ] || 0;

                const info =
                    getCrowdLevel(crowd);

                return (

                    <View
                        style={{
                            position: "absolute",

                            bottom: 118,

                            left: 18,

                            right: 18,
                        }}
                    >

                        <Pressable
                            onPress={() => {

                                router.push({
                                    pathname:
                                        "/venue/[venueId]",

                                    params: {
                                        venueId:
                                            selectedVenue.id,
                                    },
                                });
                            }}

                            style={{
                                backgroundColor:
                                    "#0a0a0a",

                                borderRadius: 22,

                                padding: 18,

                                flexDirection: "row",

                                justifyContent:
                                    "space-between",

                                alignItems:
                                    "center",
                            }}
                        >

                            <View>

                                <Text
                                    style={{
                                        color: "white",

                                        fontSize: 18,

                                        fontWeight:
                                            "800",
                                    }}
                                >
                                    {
                                        selectedVenue.name
                                    }
                                </Text>

                                <Text
                                    style={{
                                        marginTop: 4,

                                        color:
                                            info.color,

                                        fontWeight:
                                            "700",
                                    }}
                                >
                                    {info.label} • {crowd} inside now
                                </Text>

                            </View>

                            <Ionicons
                                name="chevron-forward"
                                size={22}
                                color="#00d4ff"
                            />

                        </Pressable>

                    </View>
                );
            })()}

        </View>
    );
}

/* 📍 DISTANCE */

const isNearVenue = (
    userLoc: UserLocation,

    venueLoc: {
        latitude: number;
        longitude: number;
    }
) => {

    const dx =
        userLoc.latitude -
        venueLoc.latitude;

    const dy =
        userLoc.longitude -
        venueLoc.longitude;

    const distance =
        Math.sqrt(
            dx * dx + dy * dy
        );

    return distance < 0.002;
};

/* 🌌 PREMIUM DARK MAP */

const darkMapStyle = [

    {
        elementType: "geometry",

        stylers: [
            {
                color: "#111111",
            },
        ],
    },

    {
        elementType:
            "labels.text.fill",

        stylers: [
            {
                color: "#d1d1d1",
            },
        ],
    },

    {
        elementType:
            "labels.text.stroke",

        stylers: [
            {
                color: "#111111",
            },
        ],
    },

    {
        featureType: "road",

        elementType: "geometry",

        stylers: [
            {
                color: "#2a2a2a",
            },
        ],
    },

    {
        featureType: "road",

        elementType:
            "labels.text.fill",

        stylers: [
            {
                color: "#ffffff",
            },
        ],
    },

    {
        featureType: "water",

        elementType: "geometry",

        stylers: [
            {
                color: "#0a0a0a",
            },
        ],
    },

    {
        featureType: "poi",

        stylers: [
            {
                visibility: "off",
            },
        ],
    },
];