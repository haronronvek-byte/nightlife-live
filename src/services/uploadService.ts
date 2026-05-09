import {
    ref,
    uploadBytes,
    getDownloadURL,
} from "firebase/storage";

import {
    storage,
} from "./firebase";

/* 🔥 UPLOAD IMAGE */

export const uploadImage =
    async (
        uri: string,
        path: string
    ): Promise<string> => {

        try {

            // 🔥 fetch local image
            const response =
                await fetch(uri);

            const blob =
                await response.blob();

            // 🔥 unique filename
            const filename =
                `${Date.now()}-${Math.random()
                    .toString(36)
                    .substring(2, 9)}.jpg`;

            // 🔥 storage reference
            const storageRef =
                ref(
                    storage,
                    `${path}/${filename}`
                );

            // 🔥 upload image
            await uploadBytes(
                storageRef,
                blob,
                {
                    contentType:
                        "image/jpeg",
                }
            );

          

            // 🔥 get public URL
            const downloadURL =
                await getDownloadURL(
                    storageRef
                );

            console.log(
                "✅ IMAGE UPLOADED:",
                downloadURL
            );

            return downloadURL;

        } catch (error: any) {

            console.log(
                "❌ UPLOAD ERROR:",
                error?.message || error
            );

            throw error;
        }
    };