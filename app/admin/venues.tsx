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
    subscribeToVenues,
    deleteVenue,
    updateVenue,
} from "@/src/services/venueService";

export default function AdminVenuesScreen() {

    const [venues, setVenues] =
        useState<any[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [refreshing, setRefreshing] =
        useState(false);

    /* 🔥 LIVE VENUES */

    useEffect(() => {

        const unsubscribe =
            subscribeToVenues(
                (data) => {

                    setVenues(data);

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
        (venueId: string) => {

            Alert.alert(
                "Delete Venue",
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

                                    await deleteVenue(
                                        venueId
                                    );

                                } catch (e) {

                                    console.log(e);
                                }
                            },
                    },
                ]
            );
        };

    /* ⭐ FEATURE */

    const toggleFeatured =
        async (
            venue: any
        ) => {

            try {

                await updateVenue(
                    venue.id,
                    {
                        featured:
                            !venue.featured,
                    }
                );

            } catch (e) {

                console.log(e);
            }
        };

    /* ✅ VERIFY */

    const toggleVerified =
        async (
            venue: any
        ) => {

            try {

                await updateVenue(
                    venue.id,
                    {
                        verified:
                            !venue.verified,
                    }
                );

            } catch (e) {

                console.log(e);
            }
        };

    /* 👁️ ACTIVE */

    const toggleActive =
        async (
            venue: any
        ) => {

            try {

                await updateVenue(
                    venue.id,
                    {
                        active:
                            !venue.active,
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
                    size="large"
                    color="#00d4ff"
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

                    alignItems:
                        "center",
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
                        VENUES
                    </Text>

                    <Text
                        style={{
                            color: "#666",

                            marginTop: 4,
                        }}
                    >
                        {venues.length} venues
                    </Text>

                </View>

                <Pressable
                    onPress={() =>
                        router.push(
                            "/create-venue"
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
                data={venues}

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

                            borderRadius: 24,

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
                                {item.name}
                            </Text>

                            {!!item.city && (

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
                                        item.city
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

                                {item.verified && (

                                    <View
                                        style={{
                                            backgroundColor:
                                                "#00d4ff",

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
                                            VERIFIED
                                        </Text>

                                    </View>
                                )}

                                <View
                                    style={{
                                        backgroundColor:
                                            item.active === false
                                                ? "#333"
                                                : "#00ff99",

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
                                                item.active === false
                                                    ? "#aaa"
                                                    : "#000",

                                            fontWeight:
                                                "900",

                                            fontSize:
                                                12,
                                        }}
                                    >
                                        {item.active === false
                                            ? "HIDDEN"
                                            : "LIVE"}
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

                                {/* ✏️ EDIT */}

                                <Pressable
                                    onPress={() =>
                                        router.push({
                                            pathname:
                                                "/admin/venues/edit",

                                            params: {
                                                id:
                                                    item.id,
                                            },
                                        })
                                    }

                                    style={{
                                        backgroundColor:
                                            "#00d4ff",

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
                                                "#000",

                                            fontWeight:
                                                "900",
                                        }}
                                    >
                                        EDIT
                                    </Text>

                                </Pressable>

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

                                {/* VERIFY */}

                                <Pressable
                                    onPress={() =>
                                        toggleVerified(
                                            item
                                        )
                                    }

                                    style={{
                                        backgroundColor:
                                            item.verified
                                                ? "#00d4ff"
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
                                                item.verified
                                                    ? "#000"
                                                    : "#fff",

                                            fontWeight:
                                                "800",
                                        }}
                                    >
                                        {item.verified
                                            ? "UNVERIFY"
                                            : "VERIFY"}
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
                                            item.active === false
                                                ? "#333"
                                                : "#00ff99",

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
                                                item.active === false
                                                    ? "#fff"
                                                    : "#000",

                                            fontWeight:
                                                "800",
                                        }}
                                    >
                                        {item.active === false
                                            ? "SHOW"
                                            : "HIDE"}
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
                            No venues found
                        </Text>

                    </View>
                )}
            />

        </View>
    );
}