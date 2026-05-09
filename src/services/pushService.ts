import * as Device
    from "expo-device";

import * as Notifications
    from "expo-notifications";

import Constants
    from "expo-constants";

import {
    savePushToken,
} from "./notificationService";

/* 🔔 REGISTER DEVICE */

export const registerForPushNotifications =
    async (
        userId: string
    ) => {

        try {

            if (
                !Device.isDevice
            ) {
                return;
            }

            /* 🔥 ASK PERMISSION */

            const {
                status:
                existingStatus,
            } =
                await Notifications
                    .getPermissionsAsync();

            let finalStatus =
                existingStatus;

            if (
                existingStatus !==
                "granted"
            ) {

                const {
                    status,
                } =
                    await Notifications
                        .requestPermissionsAsync();

                finalStatus =
                    status;
            }

            if (
                finalStatus !==
                "granted"
            ) {

                console.log(
                    "Push permission denied"
                );

                return;
            }

            /* 🔥 GET TOKEN */

            const token =
                await Notifications
                    .getExpoPushTokenAsync({

                        projectId:
                            Constants
                                .expoConfig
                                ?.extra
                                ?.eas
                                ?.projectId,
                    });

            console.log(
                "EXPO PUSH TOKEN:",
                token.data
            );

            /* 🔥 SAVE TOKEN */

            await savePushToken(
                userId,
                token.data
            );

        } catch (error) {

            console.log(
                "Push registration error:",
                error
            );
        }
    };

/* 🚀 SEND PUSH */

export const sendPushNotification =
    async ({
        expoPushToken,
        title,
        body,
        data = {},
    }: {
        expoPushToken: string;
        title: string;
        body: string;
        data?: any;
    }) => {

        try {

            await fetch(
                "https://exp.host/--/api/v2/push/send",
                {
                    method: "POST",

                    headers: {

                        Accept:
                            "application/json",

                        "Accept-encoding":
                            "gzip, deflate",

                        "Content-Type":
                            "application/json",
                    },

                    body: JSON.stringify({

                        to:
                            expoPushToken,

                        sound:
                            "default",

                        title,

                        body,

                        data,
                    }),
                }
            );

        } catch (error) {

            console.log(
                "Push send error:",
                error
            );
        }
    };