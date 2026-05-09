import {
    View,
    ActivityIndicator,
} from "react-native";

import {
    Redirect,
} from "expo-router";

import {
    useAuth,
} from "@/src/context/AuthContext";

export default function AuthGate({
    children,
}: {
    children: React.ReactNode;
}) {

    const {
        user,
        loading,
    } = useAuth();

    if (loading) {

        return (
            <View
                style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: "#000",
                }}
            >
                <ActivityIndicator
                    size="large"
                    color="#007AFF"
                />
            </View>
        );
    }

    // 🔐 NOT LOGGED IN
    if (!user) {

        return (
            <Redirect href="/login" />
        );
    }

    return children;
}