import { useEffect, useState } from "react";

import {
    View,
    Text,
    Image,
    Pressable,
    TextInput,
    Alert,
    ScrollView,
    Linking,
    StyleSheet,
    ActivityIndicator,
} from "react-native";

import * as ImagePicker
    from "expo-image-picker";

import {
    doc,
    getDoc,
    updateDoc,
    deleteDoc,
} from "firebase/firestore";

import {
    deleteUser,
} from "firebase/auth";

import {
    useRouter,
} from "expo-router";

import {
    db,
} from "@/src/services/firebase";

import {
    uploadImage,
} from "@/src/services/uploadService";

import {
    useAuth,
} from "@/src/context/AuthContext";

import useAdmin
    from "@/hooks/useAdmin";

export default function MeScreen() {

    const { user, logout } =
        useAuth();

    const { isAdmin } =
        useAdmin();

    const router =
        useRouter();

    const [name, setName] =
        useState("");

    const [username, setUsername] =
        useState("");

    const [bio, setBio] =
        useState("");

    const [age, setAge] =
        useState("");

    const [interests, setInterests] =
        useState("");

    const [instagram, setInstagram] =
        useState("");

    const [image, setImage] =
        useState("");

    const [saving, setSaving] =
        useState(false);

    /* 🔥 LOAD PROFILE */

    useEffect(() => {

        loadProfile();

    }, []);

    const loadProfile =
        async () => {

            if (!user) return;

            try {

                const userDoc =
                    await getDoc(
                        doc(
                            db,
                            "users",
                            user.uid
                        )
                    );

                if (
                    !userDoc.exists()
                ) {
                    return;
                }

                const data =
                    userDoc.data();

                setName(
                    data.name || ""
                );

                setUsername(
                    data.username || ""
                );

                setBio(
                    data.bio || ""
                );

                setAge(
                    data.age?.toString() || ""
                );

                setInterests(
                    data.interests || ""
                );

                setInstagram(
                    data.instagram || ""
                );

                setImage(
                    data.profileImage || ""
                );

            } catch (error) {

                console.log(
                    "LOAD PROFILE ERROR",
                    error
                );
            }
        };

    /* 🖼️ PICK IMAGE */

    const pickImage =
        async () => {

            try {

                const permission =
                    await ImagePicker.requestMediaLibraryPermissionsAsync();

                if (
                    !permission.granted
                ) {

                    Alert.alert(
                        "Permission Required",
                        "Please allow photo access"
                    );

                    return;
                }

                const result =
                    await ImagePicker.launchImageLibraryAsync({
                        mediaTypes: ["images"],

                        allowsEditing:
                            true,

                        aspect: [1, 1],

                        quality: 0.7,
                    });

                if (
                    !result.canceled
                ) {

                    setImage(
                        result.assets[0]
                            .uri
                    );
                }

            } catch (error) {

                console.log(
                    "IMAGE PICK ERROR",
                    error
                );
            }
        };

    /* 📸 OPEN INSTAGRAM */

    const openInstagram =
        async () => {

            try {

                let value =
                    instagram.trim();

                value =
                    value
                        .replace("@", "")
                        .replace(
                            "https://instagram.com/",
                            ""
                        )
                        .replace(
                            "https://www.instagram.com/",
                            ""
                        )
                        .replaceAll("/", "");

                const url =
                    `https://instagram.com/${value}`;

                await Linking.openURL(
                    url
                );

            } catch {

                Alert.alert(
                    "Error",
                    "Could not open Instagram"
                );
            }
        };

    /* 💾 SAVE PROFILE */

    const saveProfile =
        async () => {

            if (!user) return;

            try {

                setSaving(true);

                let profileImage =
                    image;

                /* 🔥 upload local image */

                if (
                    image &&
                    image.startsWith(
                        "file"
                    )
                ) {

                    profileImage =
                        await uploadImage(
                            image,
                            `profiles/${user.uid}`
                        );
                }

                await updateDoc(
                    doc(
                        db,
                        "users",
                        user.uid
                    ),
                    {
                        name:
                            name.trim(),

                        username:
                            username
                                .trim()
                                .toLowerCase(),

                        bio:
                            bio.trim(),

                        age,

                        interests:
                            interests.trim(),

                        instagram:
                            instagram.trim(),

                        profileImage,

                        updatedAt:
                            Date.now(),
                    }
                );

                setImage(
                    profileImage
                );

                Alert.alert(
                    "Success",
                    "Profile updated"
                );

            } catch (error) {

                console.log(
                    "PROFILE SAVE ERROR",
                    error
                );

                Alert.alert(
                    "Error",
                    "Failed to update profile"
                );

            } finally {

                setSaving(false);
            }
        };

    /* ❌ DELETE ACCOUNT */

    const handleDeleteAccount =
        () => {

            Alert.alert(
                "Delete Account",
                "This cannot be undone.",
                [
                    {
                        text:
                            "Cancel",

                        style:
                            "cancel",
                    },

                    {
                        text:
                            "Delete",

                        style:
                            "destructive",

                        onPress:
                            async () => {

                                if (
                                    !user
                                ) {
                                    return;
                                }

                                try {

                                    await deleteDoc(
                                        doc(
                                            db,
                                            "users",
                                            user.uid
                                        )
                                    );

                                    await deleteUser(
                                        user
                                    );

                                } catch (error) {

                                    console.log(
                                        error
                                    );

                                    Alert.alert(
                                        "Error",
                                        "Failed to delete account"
                                    );
                                }
                            },
                    },
                ]
            );
        };

    return (

        <ScrollView
            style={{
                flex: 1,
                backgroundColor:
                    "#000",
            }}
            contentContainerStyle={{
                padding: 20,
                paddingTop: 60,
                paddingBottom: 180,
            }}
            showsVerticalScrollIndicator={
                false
            }
        >

            <Text
                style={
                    styles.header
                }
            >
                My Profile
            </Text>

            {/* 🖼️ AVATAR */}

            <Pressable
                onPress={pickImage}
                style={{
                    alignSelf:
                        "center",

                    marginBottom: 35,
                }}
            >

                <View
                    style={{
                        justifyContent:
                            "center",

                        alignItems:
                            "center",
                    }}
                >

                    <Image
                        source={{
                            uri:
                                image &&
                                    image.startsWith("http")
                                    ? image
                                    : image &&
                                        image.startsWith("file")
                                        ? image
                                        : "https://picsum.photos/300",
                        }}
                        style={
                            styles.avatar
                        }
                    />

                    {saving && (

                        <View
                            style={{
                                position:
                                    "absolute",

                                width: 130,

                                height: 130,

                                borderRadius: 65,

                                backgroundColor:
                                    "rgba(0,0,0,0.5)",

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
                    )}

                </View>

            </Pressable>

            <TextInput
                value={name}
                onChangeText={
                    setName
                }
                placeholder="Name"
                placeholderTextColor="#777"
                style={styles.input}
            />

            <TextInput
                value={username}
                onChangeText={
                    setUsername
                }
                placeholder="Username"
                placeholderTextColor="#777"
                autoCapitalize="none"
                style={styles.input}
            />

            <TextInput
                value={bio}
                onChangeText={
                    setBio
                }
                placeholder="Bio"
                placeholderTextColor="#777"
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

            <TextInput
                value={age}
                onChangeText={
                    setAge
                }
                placeholder="Age"
                placeholderTextColor="#777"
                keyboardType="numeric"
                style={styles.input}
            />

            <TextInput
                value={interests}
                onChangeText={
                    setInterests
                }
                placeholder="Interests"
                placeholderTextColor="#777"
                style={styles.input}
            />

            <TextInput
                value={instagram}
                onChangeText={
                    setInstagram
                }
                placeholder="Instagram username or URL"
                placeholderTextColor="#777"
                autoCapitalize="none"
                style={styles.input}
            />

            {instagram ? (

                <Pressable
                    onPress={
                        openInstagram
                    }
                    style={
                        styles.card
                    }
                >

                    <Text
                        style={{
                            color:
                                "#ff4fd8",

                            fontWeight:
                                "700",
                        }}
                    >
                        📸 Open Instagram
                    </Text>

                </Pressable>

            ) : null}

            <Pressable
                onPress={() =>
                    router.push(
                        "/profile/tickets"
                    )
                }
                style={
                    styles.card
                }
            >

                <Text
                    style={
                        styles.cardTitle
                    }
                >
                    🎟️ My Tickets
                </Text>

                <Text
                    style={
                        styles.cardText
                    }
                >
                    View your booked events
                </Text>

            </Pressable>

            <Pressable
                onPress={() =>
                    router.push(
                        "/social/notifications"
                    )
                }
                style={[
                    styles.card,
                    {
                        marginBottom:
                            28,
                    },
                ]}
            >

                <Text
                    style={
                        styles.cardTitle
                    }
                >
                    🔔 Notifications
                </Text>

                <Text
                    style={
                        styles.cardText
                    }
                >
                    Friend requests and activity
                </Text>

            </Pressable>

            {isAdmin && (

                <Pressable
                    onPress={() =>
                        router.push(
                            "/admin"
                        )
                    }
                    style={
                        styles.primaryButton
                    }
                >

                    <Text
                        style={
                            styles.primaryButtonText
                        }
                    >
                        👑 Admin Panel
                    </Text>

                </Pressable>
            )}

            {/* 💾 SAVE */}

            <Pressable
                onPress={
                    saveProfile
                }
                disabled={saving}
                style={[
                    styles.primaryButton,
                    {
                        opacity:
                            saving
                                ? 0.6
                                : 1,
                    },
                ]}
            >

                {saving ? (

                    <ActivityIndicator color="#000" />

                ) : (

                    <Text
                        style={
                            styles.primaryButtonText
                        }
                    >
                        Save Profile
                    </Text>

                )}

            </Pressable>

            <Pressable
                onPress={logout}
                style={
                    styles.secondaryButton
                }
            >

                <Text
                    style={
                        styles.secondaryButtonText
                    }
                >
                    Logout
                </Text>

            </Pressable>

            <Pressable
                onPress={
                    handleDeleteAccount
                }
                style={
                    styles.deleteButton
                }
            >

                <Text
                    style={
                        styles.deleteButtonText
                    }
                >
                    Delete Account
                </Text>

            </Pressable>

        </ScrollView>
    );
}

const styles = StyleSheet.create({

    header: {

        color: "white",

        fontSize: 42,

        fontWeight: "700",

        marginBottom: 35,
    },

    avatar: {

        width: 130,

        height: 130,

        borderRadius: 65,

        borderWidth: 3,

        borderColor:
            "#00d4ff",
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

    card: {

        backgroundColor:
            "#111",

        padding: 18,

        borderRadius: 20,

        marginBottom: 16,
    },

    cardTitle: {

        color: "white",

        fontSize: 18,

        fontWeight: "600",
    },

    cardText: {

        color: "#777",

        marginTop: 4,
    },

    primaryButton: {

        backgroundColor:
            "#00d4ff",

        padding: 20,

        borderRadius: 20,

        alignItems:
            "center",

        marginBottom: 16,
    },

    primaryButtonText: {

        color: "#000",

        fontWeight:
            "700",

        fontSize: 18,
    },

    secondaryButton: {

        backgroundColor:
            "#1a1a1a",

        padding: 20,

        borderRadius: 20,

        alignItems:
            "center",

        marginBottom: 16,
    },

    secondaryButtonText: {

        color: "white",

        fontWeight:
            "700",

        fontSize: 18,
    },

    deleteButton: {

        backgroundColor:
            "#220000",

        padding: 20,

        borderRadius: 20,

        alignItems:
            "center",

        borderWidth: 1,

        borderColor:
            "#ff3333",
    },

    deleteButtonText: {

        color:
            "#ff4444",

        fontWeight:
            "700",

        fontSize: 18,
    },
});