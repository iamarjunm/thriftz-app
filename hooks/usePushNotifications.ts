import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { sanityClient } from '@/lib/sanity';

const isExpoGo = Constants.appOwnership === 'expo';

if (!isExpoGo) {
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowAlert: true,
            shouldPlaySound: true,
            shouldSetBadge: true,
            shouldShowBanner: true,
            shouldShowList: true,
        }),
    });
}

export function usePushNotifications() {
    const [devicePushToken, setDevicePushToken] = useState<string | undefined>(undefined);
    const [notification, setNotification] = useState<Notifications.Notification | undefined>(undefined);
    const notificationListener = useRef<Notifications.EventSubscription>();
    const responseListener = useRef<Notifications.EventSubscription>();
    const { user } = useAuth();

    const SANITY_PROJECT_ID = Constants.expoConfig?.extra?.sanityProjectId;
    const SANITY_DATASET = Constants.expoConfig?.extra?.sanityDataset;
    const SANITY_API_VERSION = Constants.expoConfig?.extra?.sanityApiVersion;
    const SANITY_TOKEN = Constants.expoConfig?.extra?.sanityToken;

    useEffect(() => {
        if (isExpoGo) return;

        registerForPushNotificationsAsync().then(token => {
            setDevicePushToken(token);
            if (token && user?.uid) {
                saveTokenToSanity(user.uid, token);
            }
        });

        notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
            setNotification(notification);
        });

        responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
            console.log(response);
        });

        return () => {
            if (notificationListener.current) {
                notificationListener.current.remove();
            }
            if (responseListener.current) {
                responseListener.current.remove();
            }
        };
    }, [user]);

    async function saveTokenToSanity(uid: string, token: string) {
        if (!SANITY_TOKEN) return;

        try {
            // 1. Fetch user profile document ID based on UID
            const query = `*[_type == "userProfile" && uid == $uid][0]`;
            const queryParams = new URLSearchParams();
            queryParams.append("query", query);
            queryParams.append("$uid", `"${uid}"`);

            const queryUrl = `https://${SANITY_PROJECT_ID}.api.sanity.io/v${SANITY_API_VERSION}/data/query/${SANITY_DATASET}?${queryParams.toString()}`;
            console.log("Checking Sanity for UID:", uid);

            const checkResponse = await fetch(queryUrl, {
                method: "GET",
                headers: { "Content-Type": "application/json" }
            });

            const checkData = await checkResponse.json();
            console.log("Sanity Read Response:", JSON.stringify(checkData));

            if (checkData.result && checkData.result._id) {
                const existingId = checkData.result._id;
                const existingTokens = checkData.result.fcmToken || [];

                // Append if not exists
                if (!existingTokens.includes(token)) {
                    const newTokens = [...existingTokens, token];

                    const mutateUrl = `https://${SANITY_PROJECT_ID}.api.sanity.io/v${SANITY_API_VERSION}/data/mutate/${SANITY_DATASET}`;
                    const updateResponse = await fetch(mutateUrl, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${SANITY_TOKEN}`,
                        },
                        body: JSON.stringify({
                            mutations: [{
                                patch: {
                                    id: existingId,
                                    set: { fcmToken: newTokens },
                                }
                            }]
                        }),
                    });

                    const result = await updateResponse.json();
                    console.log("Saved new push token to user profile", JSON.stringify(result));
                } else {
                    console.log("Token already exists in Sanity profile");
                }
            } else {
                console.warn(`User profile for uid ${uid} not found in Sanity!`);
            }
        } catch (error) {
            console.error("Failed to save push token to Sanity", error);
        }
    }

    return {
        devicePushToken,
        notification,
    };
}

async function registerForPushNotificationsAsync() {
    let token;

    if (isExpoGo) {
        console.log('Push notifications are not supported in Expo Go. Skipping push token registration.');
        return undefined;
    }

    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
            name: 'default',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#FF231F7C',
        });
    }

    if (Device.isDevice) {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;
        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }
        if (finalStatus !== 'granted') {
            console.log('Failed to get push token for push notification!');
            return;
        }
        try {
            const projectId = Constants.expoConfig?.extra?.eas?.projectId;
            // Getting Device Push Token instead of Expo Push Token to feed into firebase-admin directly
            token = (await Notifications.getDevicePushTokenAsync()).data;
            console.log("Push token:", token);
        } catch (e) {
            console.warn("Could not get device push token. A custom native build is required.", e);
        }
    } else {
        console.log('Must use physical device for Push Notifications');
    }

    return token;
}
