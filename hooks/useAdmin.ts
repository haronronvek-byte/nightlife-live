import {
    useEffect,
    useState,
} from "react";

import {
    doc,
    getDoc,
} from "firebase/firestore";

import {
    db,
} from "../src//services//firebase";

import {
    useAuth,
} from "../src/context/AuthContext";

export default function useAdmin() {

    const { user } = useAuth();

    const [isAdmin, setIsAdmin] =
        useState(false);

    const [loading, setLoading] =
        useState(true);

    useEffect(() => {

        if (!user) {

            setLoading(false);

            return;
        }

        checkAdmin();

    }, [user]);

    const checkAdmin =
        async () => {

            try {

                const ref =
                    doc(
                        db,
                        "users",
                        user!.uid
                    );

                const snap =
                    await getDoc(ref);

                if (
                    snap.exists()
                ) {

                    const data =
                        snap.data();

                    setIsAdmin(
                        data.role ===
                        "admin"
                    );
                }

            } catch (e) {

                console.log(
                    "ADMIN ERROR:",
                    e
                );

            } finally {

                setLoading(false);
            }
        };

    return {
        isAdmin,
        loading,
    };
}