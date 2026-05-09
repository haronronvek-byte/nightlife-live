import {
    DarkTheme,
    DefaultTheme,
    ThemeProvider,
} from "@react-navigation/native";

import { Stack } from "expo-router";

import { StatusBar } from "expo-status-bar";

import { useColorScheme } from "@/hooks/use-color-scheme";

import { AuthProvider } from "@/src/context/AuthContext";

export default function RootLayout() {

    const colorScheme = useColorScheme();

    return (

        <AuthProvider>

            <ThemeProvider
                value={
                    colorScheme === "dark"
                        ? DarkTheme
                        : DefaultTheme
                }
            >

                <Stack
                    screenOptions={{
                        headerShown: false,
                    }}
                >

                    {/* 🔐 AUTH */}
                    <Stack.Screen
                        name="(auth)"
                    />

                    {/* 📱 MAIN APP */}
                    <Stack.Screen
                        name="(tabs)"
                    />

                    {/* 🔥 DISCOVER */}
                    <Stack.Screen
                        name="discover/swipe"
                    />

                    {/* 🎟️ PROFILE */}
                    <Stack.Screen
                        name="profile/tickets"
                    />

                    {/* 🔔 SOCIAL */}
                    <Stack.Screen
                        name="social/notifications"
                    />

                    {/* 🏙️ VENUES */}
                    <Stack.Screen
                        name="venue/[venueId]"
                    />

                    {/* 👤 USER PROFILE */}
                    <Stack.Screen
                        name="profile/[userId]"
                    />

                    {/* 🪟 MODAL */}
                    <Stack.Screen
                        name="modal"
                        options={{
                            presentation: "modal",
                            title: "Modal",
                        }}
                    />

                </Stack>

                <StatusBar style="light" />

            </ThemeProvider>

        </AuthProvider>
    );
}