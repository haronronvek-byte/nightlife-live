import { useEffect, useState } from "react";

import {
    View,
    Text,
    TextInput,
    Pressable,
    Alert,
} from "react-native";

import {
    signInWithEmailAndPassword,
    sendPasswordResetEmail,
} from "firebase/auth";

import { auth } from "@/src/services/firebase";

import {
    useRouter,
} from "expo-router";

import {
    useAuth,
} from "@/src/context/AuthContext";

export default function LoginScreen() {

    const router = useRouter();

    const { user } = useAuth();

    const [email, setEmail] =
        useState("");

    const [password, setPassword] =
        useState("");

    const [loading, setLoading] =
        useState(false);

    /* ✅ AUTO REDIRECT */
    useEffect(() => {

        if (user) {

            router.replace("/(tabs)");
        }

    }, [user]);

    /* 🔐 LOGIN */
    const handleLogin = async () => {

        if (!email || !password) {

            Alert.alert(
                "Error",
                "Please fill all fields"
            );

            return;
        }

        try {

            setLoading(true);

            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

        } catch (error: any) {

            Alert.alert(
                "Login Failed",
                error.message
            );

        } finally {

            setLoading(false);
        }
    };

    /* 🔁 RESET PASSWORD */
    const handleForgotPassword =
        async () => {

            if (!email) {

                Alert.alert(
                    "Enter Email",
                    "Please enter your email first."
                );

                return;
            }

            try {

                await sendPasswordResetEmail(
                    auth,
                    email
                );

                Alert.alert(
                    "Password Reset",
                    "Check your email for reset instructions."
                );

            } catch (error: any) {

                Alert.alert(
                    "Error",
                    error.message
                );
            }
        };

    return (

        <View
            style={{
                flex: 1,
                backgroundColor: "#000",
                justifyContent: "center",
                padding: 24,
            }}
        >

            {/* 🔥 LOGO/TITLE */}

            <Text
                style={{
                    color: "white",
                    fontSize: 42,
                    fontWeight: "bold",
                    marginBottom: 12,
                }}
            >
                Nightlife
            </Text>

            <Text
                style={{
                    color: "#777",
                    fontSize: 16,
                    marginBottom: 40,
                }}
            >
                Discover venues, events & people near you.
            </Text>

            {/* 📧 EMAIL */}

            <TextInput
                placeholder="Email"
                placeholderTextColor="#666"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                style={{
                    backgroundColor: "#111",
                    color: "white",
                    padding: 16,
                    borderRadius: 16,
                    marginBottom: 16,
                    fontSize: 16,
                }}
            />

            {/* 🔒 PASSWORD */}

            <TextInput
                placeholder="Password"
                placeholderTextColor="#666"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                style={{
                    backgroundColor: "#111",
                    color: "white",
                    padding: 16,
                    borderRadius: 16,
                    marginBottom: 18,
                    fontSize: 16,
                }}
            />

            {/* 🔁 FORGOT PASSWORD */}

            <Pressable
                onPress={
                    handleForgotPassword
                }
                style={{
                    marginBottom: 28,
                }}
            >

                <Text
                    style={{
                        color: "#00d4ff",
                        fontWeight: "600",
                    }}
                >
                    Forgot Password?
                </Text>

            </Pressable>

            {/* 🚀 LOGIN BUTTON */}

            <Pressable
                onPress={handleLogin}
                disabled={loading}
                style={{
                    backgroundColor: "#00d4ff",
                    padding: 18,
                    borderRadius: 18,
                    alignItems: "center",
                    opacity: loading ? 0.5 : 1,
                }}
            >

                <Text
                    style={{
                        color: "#000",
                        fontWeight: "bold",
                        fontSize: 18,
                    }}
                >
                    {loading
                        ? "Signing In..."
                        : "Login"}
                </Text>

            </Pressable>

            {/* 🆕 REGISTER */}

            <Pressable
                onPress={() =>
                    router.push("/register")
                }
                style={{
                    marginTop: 26,
                    alignItems: "center",
                }}
            >

                <Text
                    style={{
                        color: "#888",
                        fontSize: 15,
                    }}
                >
                    Don't have an account?{" "}

                    <Text
                        style={{
                            color: "#00d4ff",
                            fontWeight: "600",
                        }}
                    >
                        Create Account
                    </Text>

                </Text>

            </Pressable>

        </View>
    );
}