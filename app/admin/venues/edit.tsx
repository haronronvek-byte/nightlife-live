import {
    View,
    Text,
    TextInput,
    ScrollView,
    Pressable,
    Alert,
    ActivityIndicator,
    Image,
} from "react-native";

import {
    useEffect,
    useState,
} from "react";

import * as ImagePicker from "expo-image-picker";

import {
    useLocalSearchParams,
    router,
} from "expo-router";

import {
    getVenueById,
    updateVenue,
} from "@/src/services/venueService";

import {
    uploadImage,
} from "@/src/services/uploadService";

export default function EditVenueScreen() {

    const { id } =
        useLocalSearchParams();

    const [loading, setLoading] =
        useState(true);

    const [saving, setSaving] =
        useState(false);

    const [uploading, setUploading] =
        useState(false);

    const [name, setName] =
        useState("");

    const [description,
        setDescription] =
        useState("");

    const [image, setImage] =
        useState("");

    const [city, setCity] =
        useState("");

    const [music, setMusic] =
        useState("");

    const [address, setAddress] =
        useState("");

    /* 🔥 LOAD */

    useEffect(() => {

        loadVenue();

    }, []);

    const loadVenue =
        async () => {

            try {

                const venue =
                    await getVenueById(
                        id as string
                    );

                console.log(
                    "🔥 EDIT VENUE:",
                    venue
                );

                if (!venue) {

                    Alert.alert(
                        "Error",
                        "Venue not found"
                    );

                    return;
                }

                setName(
                    venue.name || ""
                );

                setDescription(
                    venue.description || ""
                );

                setImage(
                    venue.image || ""
                );

                setCity(
                    venue.city || ""
                );

                setMusic(
                    venue.music || ""
                );

                setAddress(
                    venue.address || ""
                );

            } catch (e) {

                console.log(e);

            } finally {

                setLoading(false);
            }
        };

    /* 🖼️ PICK IMAGE */

    const pickImage =
        async () => {

            try {

                const result =
                    await ImagePicker.launchImageLibraryAsync({
                        mediaTypes: ["images"],

                        quality: 0.7,
                    });

                if (
                    result.canceled
                ) {
                    return;
                }

                setUploading(true);

                const uploaded =
                    await uploadImage(
                        result.assets[0].uri,
                        "venues"
                    );

                setImage(
                    uploaded
                );

            } catch (e) {

                console.log(e);

                Alert.alert(
                    "Upload failed"
                );

            } finally {

                setUploading(false);
            }
        };

    /* 💾 SAVE */

    const handleSave =
        async () => {

            if (!name) {

                Alert.alert(
                    "Venue name required"
                );

                return;
            }

            try {

                setSaving(true);

                await updateVenue(
                    id as string,
                    {
                        name,
                        description,
                        image,
                        city,
                        music,
                        address,
                    }
                );

                Alert.alert(
                    "Success",
                    "Venue updated"
                );

                router.back();

            } catch (e) {

                console.log(e);

                Alert.alert(
                    "Error",
                    "Failed to update venue"
                );

            } finally {

                setSaving(false);
            }
        };

    /* ⏳ LOADING */

    if (loading) {

        return (

            <View
                style={{
                    flex: 1,
                    backgroundColor: "#000",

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

        <ScrollView
            style={{
                flex: 1,
                backgroundColor: "#000",
            }}
            contentContainerStyle={{
                padding: 20,
                paddingTop: 60,
                paddingBottom: 120,
            }}
        >

            {/* TITLE */}

            <Text
                style={{
                    color: "white",

                    fontSize: 34,

                    fontWeight: "800",

                    marginBottom: 30,
                }}
            >
                Edit Venue
            </Text>

            {/* IMAGE */}

            {!!image && (

                <Image
                    source={{
                        uri: image,
                    }}
                    style={{
                        width: "100%",
                        height: 220,

                        borderRadius: 24,

                        marginBottom: 18,
                    }}
                />
            )}

            <Pressable
                onPress={pickImage}
                style={{
                    backgroundColor:
                        "#111",

                    paddingVertical: 16,

                    borderRadius: 18,

                    alignItems: "center",

                    marginBottom: 24,
                }}
            >

                <Text
                    style={{
                        color: "#00d4ff",

                        fontWeight: "700",
                    }}
                >
                    {uploading
                        ? "Uploading..."
                        : "Change Image"}
                </Text>

            </Pressable>

            {/* NAME */}

            <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Venue name"
                placeholderTextColor="#666"
                style={{
                    backgroundColor:
                        "#111",

                    color: "white",

                    padding: 16,

                    borderRadius: 16,

                    marginBottom: 18,
                }}
            />

            {/* CITY */}

            <TextInput
                value={city}
                onChangeText={setCity}
                placeholder="City"
                placeholderTextColor="#666"
                style={{
                    backgroundColor:
                        "#111",

                    color: "white",

                    padding: 16,

                    borderRadius: 16,

                    marginBottom: 18,
                }}
            />

            {/* ADDRESS */}

            <TextInput
                value={address}
                onChangeText={setAddress}
                placeholder="Address"
                placeholderTextColor="#666"
                style={{
                    backgroundColor:
                        "#111",

                    color: "white",

                    padding: 16,

                    borderRadius: 16,

                    marginBottom: 18,
                }}
            />

            {/* MUSIC */}

            <TextInput
                value={music}
                onChangeText={setMusic}
                placeholder="Music style"
                placeholderTextColor="#666"
                style={{
                    backgroundColor:
                        "#111",

                    color: "white",

                    padding: 16,

                    borderRadius: 16,

                    marginBottom: 18,
                }}
            />

            {/* DESCRIPTION */}

            <TextInput
                value={description}
                onChangeText={
                    setDescription
                }
                placeholder="Description"
                placeholderTextColor="#666"
                multiline
                style={{
                    backgroundColor:
                        "#111",

                    color: "white",

                    padding: 16,

                    borderRadius: 16,

                    marginBottom: 30,

                    minHeight: 140,

                    textAlignVertical:
                        "top",
                }}
            />

            {/* SAVE */}

            <Pressable
                onPress={handleSave}
                disabled={
                    saving ||
                    uploading
                }
                style={{
                    backgroundColor:
                        "#00d4ff",

                    paddingVertical: 18,

                    borderRadius: 18,

                    alignItems: "center",

                    opacity:
                        saving ||
                            uploading
                            ? 0.5
                            : 1,
                }}
            >

                <Text
                    style={{
                        color: "#000",

                        fontWeight: "900",

                        fontSize: 18,
                    }}
                >
                    {saving
                        ? "Saving..."
                        : "Save Changes"}
                </Text>

            </Pressable>

        </ScrollView>
    );
}