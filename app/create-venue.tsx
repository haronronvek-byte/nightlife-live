import { useState } from "react";

import {
    View,
    Text,
    TextInput,
    Pressable,
    Alert,
    ScrollView,
    Image,
    StyleSheet,
    ActivityIndicator,
} from "react-native";

import * as ImagePicker
    from "expo-image-picker";

import { useRouter }
    from "expo-router";

import {
    createVenue,
} from "@/src/services/venueService";

import {
    uploadImage,
} from "@/src/services/uploadService";

import {
    useAuth,
} from "@/src/context/AuthContext";

export default function CreateVenueScreen() {

    const router =
        useRouter();

    const { user } =
        useAuth();

    const [name, setName] =
        useState("");

    const [
        description,
        setDescription,
    ] = useState("");

    const [address, setAddress] =
        useState("");

    const [city, setCity] =
        useState("");

    const [category, setCategory] =
        useState("");

    const [genres, setGenres] =
        useState("");

    const [instagram, setInstagram] =
        useState("");

    const [latitude, setLatitude] =
        useState("");

    const [longitude, setLongitude] =
        useState("");

    const [image, setImage] =
        useState("");

    const [loading, setLoading] =
        useState(false);

    /* 🖼️ PICK IMAGE */

    const pickImage =
        async () => {

            const result =
                await ImagePicker.launchImageLibraryAsync({
                    mediaTypes: ["images"],

                    allowsEditing:
                        true,

                    aspect: [16, 9],

                    quality: 0.8,
                });

            if (
                !result.canceled
            ) {

                setImage(
                    result.assets[0].uri
                );
            }
        };

    /* 🚀 CREATE VENUE */

    const handleCreateVenue =
        async () => {

            if (
                !name ||
                !description ||
                !latitude ||
                !longitude
            ) {

                Alert.alert(
                    "Error",
                    "Please fill required fields"
                );

                return;
            }

            if (!user) return;

            try {

                setLoading(true);

                let imageUrl =
                    image;

                /* 🔥 upload image */

                if (
                    image &&
                    image.startsWith(
                        "file"
                    )
                ) {

                    imageUrl =
                        await uploadImage(
                            image,
                            "venues"
                        );
                }

                const venueId =
                    await createVenue({

                        name,

                        description,

                        address,

                        city,

                        category,

                        image:
                            imageUrl,

                        instagram,

                        latitude:
                            Number(
                                latitude
                            ),

                        longitude:
                            Number(
                                longitude
                            ),

                        musicGenres:
                            genres
                                .split(",")
                                .map(
                                    (
                                        item
                                    ) =>
                                        item.trim()
                                ),

                        featured:
                            false,

                        verified:
                            true,
                    });

                Alert.alert(
                    "Success",
                    "Venue created successfully"
                );

                router.replace({
                    pathname:
                        "/venue/[venueId]",

                    params: {
                        venueId,
                    },
                });

            } catch (error) {

                console.log(
                    error
                );

                Alert.alert(
                    "Error",
                    "Failed to create venue"
                );

            } finally {

                setLoading(false);
            }
        };

    return (

        <ScrollView
            style={
                styles.container
            }
            contentContainerStyle={{
                padding: 20,
                paddingTop: 60,
                paddingBottom: 120,
            }}
            showsVerticalScrollIndicator={
                false
            }
        >

            {/* 🔥 HEADER */}

            <Text
                style={
                    styles.header
                }
            >
                Create Venue
            </Text>

            {/* 🖼️ IMAGE */}

            <Pressable
                onPress={
                    pickImage
                }
                style={
                    styles.imagePicker
                }
            >

                {image ? (

                    <Image
                        source={{
                            uri: image,
                        }}
                        style={
                            styles.image
                        }
                    />

                ) : (

                    <Text
                        style={
                            styles.imagePlaceholder
                        }
                    >
                        📸 Upload Venue Image
                    </Text>
                )}

            </Pressable>

            {/* 🏙️ NAME */}

            <TextInput
                placeholder="Venue Name"
                placeholderTextColor="#777"
                value={name}
                onChangeText={
                    setName
                }
                style={
                    styles.input
                }
            />

            {/* 📝 DESCRIPTION */}

            <TextInput
                placeholder="Description"
                placeholderTextColor="#777"
                value={
                    description
                }
                onChangeText={
                    setDescription
                }
                multiline
                style={[
                    styles.input,
                    {
                        height: 120,
                        textAlignVertical:
                            "top",
                    },
                ]}
            />

            {/* 📍 ADDRESS */}

            <TextInput
                placeholder="Address"
                placeholderTextColor="#777"
                value={address}
                onChangeText={
                    setAddress
                }
                style={
                    styles.input
                }
            />

            {/* 🌆 CITY */}

            <TextInput
                placeholder="City"
                placeholderTextColor="#777"
                value={city}
                onChangeText={
                    setCity
                }
                style={
                    styles.input
                }
            />

            {/* 🎵 CATEGORY */}

            <TextInput
                placeholder="Category (Club, Bar, Lounge...)"
                placeholderTextColor="#777"
                value={category}
                onChangeText={
                    setCategory
                }
                style={
                    styles.input
                }
            />

            {/* 🎧 GENRES */}

            <TextInput
                placeholder="Music Genres (House, DnB, Afrobeats)"
                placeholderTextColor="#777"
                value={genres}
                onChangeText={
                    setGenres
                }
                style={
                    styles.input
                }
            />

            {/* 📸 INSTAGRAM */}

            <TextInput
                placeholder="Instagram"
                placeholderTextColor="#777"
                value={instagram}
                onChangeText={
                    setInstagram
                }
                autoCapitalize="none"
                style={
                    styles.input
                }
            />

            {/* 📍 LATITUDE */}

            <TextInput
                placeholder="Latitude"
                placeholderTextColor="#777"
                value={latitude}
                onChangeText={
                    setLatitude
                }
                keyboardType="numeric"
                style={
                    styles.input
                }
            />

            {/* 📍 LONGITUDE */}

            <TextInput
                placeholder="Longitude"
                placeholderTextColor="#777"
                value={longitude}
                onChangeText={
                    setLongitude
                }
                keyboardType="numeric"
                style={[
                    styles.input,
                    {
                        marginBottom: 30,
                    },
                ]}
            />

            {/* 🚀 CREATE */}

            <Pressable
                disabled={
                    loading
                }
                onPress={
                    handleCreateVenue
                }
                style={[
                    styles.button,
                    {
                        opacity:
                            loading
                                ? 0.6
                                : 1,
                    },
                ]}
            >

                {loading ? (

                    <ActivityIndicator color="#000" />

                ) : (

                    <Text
                        style={
                            styles.buttonText
                        }
                    >
                        Create Venue
                    </Text>

                )}

            </Pressable>

        </ScrollView>
    );
}

const styles =
    StyleSheet.create({

        container: {

            flex: 1,

            backgroundColor:
                "#000",
        },

        header: {

            color: "white",

            fontSize: 38,

            fontWeight: "700",

            marginBottom: 30,
        },

        imagePicker: {

            height: 220,

            backgroundColor:
                "#111",

            borderRadius: 24,

            justifyContent:
                "center",

            alignItems:
                "center",

            marginBottom: 20,

            overflow: "hidden",
        },

        image: {

            width: "100%",

            height: "100%",
        },

        imagePlaceholder: {

            color: "#777",

            fontSize: 16,

            fontWeight: "600",
        },

        input: {

            backgroundColor:
                "#111",

            color: "white",

            padding: 18,

            borderRadius: 18,

            marginBottom: 16,

            fontSize: 16,
        },

        button: {

            backgroundColor:
                "#00d4ff",

            paddingVertical: 20,

            borderRadius: 22,

            alignItems:
                "center",
        },

        buttonText: {

            color: "#000",

            fontWeight: "700",

            fontSize: 18,
        },
    });