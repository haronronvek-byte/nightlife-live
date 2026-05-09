import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import {
    User,
    onAuthStateChanged,
    signOut,
} from "firebase/auth";

import {
    doc,
    updateDoc,
} from "firebase/firestore";

import * as Location
    from "expo-location";

import {
    auth,
    db,
} from "@/src/services/firebase";

import {
    registerForPushNotifications,
} from "@/src/services/pushService";

type AuthContextType = {

    user: User | null;

    loading: boolean;

    logout: () => Promise<void>;
};

const AuthContext =
    createContext<AuthContextType | null>(
        null
    );

export const AuthProvider = ({
    children,
}: {
    children: React.ReactNode;
}) => {

    const [user, setUser] =
        useState<User | null>(null);

    const [loading, setLoading] =
        useState(true);

    /* 📍 SAVE LOCATION */

    const startLocationTracking =
        async (
            uid: string
        ) => {

            try {

                const {
                    status,
                } =
                    await Location
                        .requestForegroundPermissionsAsync();

                if (
                    status !==
                    "granted"
                ) {
                    return;
                }

                const location =
                    await Location
                        .getCurrentPositionAsync({

                            accuracy:
                                Location
                                    .Accuracy
                                    .Balanced,
                        });

                await updateDoc(

                    doc(
                        db,
                        "users",
                        uid
                    ),

                    {
                        location: {

                            lat:
                                location
                                    .coords
                                    .latitude,

                            lng:
                                location
                                    .coords
                                    .longitude,

                            updatedAt:
                                Date.now(),
                        },
                    }
                );

            } catch (error) {

                console.log(
                    "LOCATION ERROR:",
                    error
                );
            }
        };

    /* 🔥 AUTH */

    useEffect(() => {

        const unsubscribe =
            onAuthStateChanged(

                auth,

                async (
                    firebaseUser
                ) => {

                    try {

                        setUser(
                            firebaseUser
                        );

                        /* 🔥 USER LOGGED IN */

                        if (
                            firebaseUser
                        ) {

                            /* 📍 LOCATION */

                            await startLocationTracking(
                                firebaseUser.uid
                            );

                            /* 🔔 PUSH */

                            await registerForPushNotifications(
                                firebaseUser.uid
                            );
                        }

                    } catch (e) {

                        console.log(
                            "AUTH ERROR:",
                            e
                        );

                    } finally {

                        setLoading(
                            false
                        );
                    }
                }
            );

        return unsubscribe;

    }, []);

    /* 🚪 LOGOUT */

    const logout =
        async () => {

            try {

                await signOut(
                    auth
                );

            } catch (error) {

                console.log(
                    "LOGOUT ERROR:",
                    error
                );
            }
        };

    return (

        <AuthContext.Provider
            value={{

                user,

                loading,

                logout,
            }}
        >

            {children}

        </AuthContext.Provider>
    );
};

/* ✅ HOOK */

export const useAuth =
    () => {

        const context =
            useContext(
                AuthContext
            );

        if (!context) {

            throw new Error(

                "useAuth must be used inside AuthProvider"
            );
        }

        return context;
    };