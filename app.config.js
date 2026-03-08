// We use module.exports for better compatibility with all node environments
module.exports = {
    "expo": {
        "name": "Thriftz",
        "slug": "thriftz-app",
        "version": "1.0.4",
        "icon": "./assets/icon_main.png",
        "scheme": "thriftzapp",
        "userInterfaceStyle": "automatic",
        "newArchEnabled": true,
        "ios": {
            "supportsTablet": true,
            "bundleIdentifier": "com.anonymous.thriftzapp",
            "googleServicesFile": "./GoogleService-Info.plist",
            "buildNumber": "12",
            "infoPlist": {
                "ITSAppUsesNonExemptEncryption": false,
                "NSCameraUsageDescription": "Thriftz needs access to your camera so you can take photos of items you want to sell or lend.",
                "NSPhotoLibraryUsageDescription": "Thriftz needs access to your photo library so you can upload pictures of your items.",
                "NSPhotoLibraryAddUsageDescription": "Thriftz needs access to your photo library so you can save images of items."
            }
        },
        "android": {
            "versionCode": 12,
            "adaptiveIcon": {
                "backgroundColor": "#FFFFFF",
                "foregroundImage": "./assets/thriftz.png"
            },
            "resizeableActivity": true,
            "predictiveBackGestureEnabled": false,
            "package": "com.anonymous.thriftzapp",
            "googleServicesFile": "./google-services.json"
        },
        "web": {
            "output": "static",
            "favicon": "./assets/thriftz.png"
        },
        "plugins": [
            "expo-router",
            [
                "expo-notifications",
                {
                    "icon": "./assets/thriftz.png",
                    "color": "#7C3AED",
                    "sounds": []
                }
            ],
            "expo-dev-client",
            [
                "expo-splash-screen",
                {
                    "image": "./assets/thriftz.png",
                    "imageWidth": 200,
                    "resizeMode": "contain",
                    "backgroundColor": "#ffffff",
                    "dark": {
                        "backgroundColor": "#000000"
                    }
                }
            ],
            "expo-web-browser"
        ],
        "experiments": {
            "typedRoutes": true
        },
        "extra": {
            "sanityProjectId": process.env.SANITY_PROJECT_ID,
            "sanityDataset": process.env.SANITY_DATASET,
            "sanityApiVersion": process.env.SANITY_API_VERSION,
            "apiUrl": process.env.API_URL || "https://mujthriftz.in/api",
            "firebaseApiKey": process.env.FIREBASE_API_KEY,
            "firebaseAuthDomain": process.env.FIREBASE_AUTH_DOMAIN,
            "firebaseProjectId": process.env.FIREBASE_PROJECT_ID,
            "firebaseStorageBucket": process.env.FIREBASE_STORAGE_BUCKET,
            "firebaseMessagingSenderId": process.env.FIREBASE_MESSAGING_SENDER_ID,
            "firebaseAppId": process.env.FIREBASE_APP_ID,
            "firebaseMeasurementId": process.env.FIREBASE_MEASUREMENT_ID,
            "razorpayKeyId": process.env.RAZORPAY_KEY_ID,
            "router": {},
            "eas": {
                "projectId": "3008ea73-172d-41bc-9002-f3ca7fc36845"
            }
        },
        "runtimeVersion": {
            "policy": "appVersion"
        }
    }
}
