import {
    View,
    Text,
    Pressable,
} from "react-native";

import { router } from "expo-router";

import useAdmin from "../../hooks/useAdmin";

export default function AdminScreen() {

    const {
        isAdmin,
        loading,
    } = useAdmin();

    if (loading) {
        return null;
    }

    if (!isAdmin) {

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
                        fontSize: 18,
                    }}
                >
                    Access denied
                </Text>

            </View>
        );
    }

    return (
        <View
            style={{
                flex: 1,
                backgroundColor: "#000",
                padding: 24,
                paddingTop: 80,
            }}
        >

            <Text
                style={{
                    color: "white",
                    fontSize: 30,
                    fontWeight: "800",
                    marginBottom: 30,
                }}
            >
                ADMIN PANEL
            </Text>

            <Pressable
                onPress={() =>
                    router.push(
                        "/admin/venues"
                    )
                }

                style={{
                    backgroundColor:
                        "#00d4ff",

                    padding: 18,

                    borderRadius: 18,

                    marginBottom: 16,
                }}
            >

                <Text
                    style={{
                        color: "#000",
                        fontWeight: "900",
                        fontSize: 16,
                    }}
                >
                    MANAGE VENUES
                </Text>

            </Pressable>

        </View>
    );
}