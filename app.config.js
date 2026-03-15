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
            "sanityProjectId": process.env.SANITY_PROJECT_ID || "d1luwhf2",
            "sanityDataset": process.env.SANITY_DATASET || "production",
            "sanityApiVersion": process.env.SANITY_API_VERSION || "2024-01-01",
            "sanityToken": "skjrxgsL8YXlkxiwYXTISMRU3FLKyeGSboaLyd9ZnnFcdfP3EPrs750y3vaOilG8GxOcQEd8E7epCuDOeRD9T5oopG0H8gupZKwfyRAp46anXfxdkiL9Twx4cqK1hEmqyVZnNkb05D3hKbIqPM2v83SKQALjTsKKPJ5KVVD6igX6R3ZWDzX0",
            "apiUrl": process.env.API_URL || "https://mujthriftz.in/api",
            "firebaseApiKey": process.env.FIREBASE_API_KEY || "AIzaSyDxI2Y7fiOy7D5qLXfFT4CB0BmRvM_pOf8",
            "firebaseAuthDomain": process.env.FIREBASE_AUTH_DOMAIN || "mujthriftz.firebaseapp.com",
            "firebaseProjectId": process.env.FIREBASE_PROJECT_ID || "mujthriftz",
            "firebaseStorageBucket": process.env.FIREBASE_STORAGE_BUCKET || "mujthriftz.firebasestorage.app",
            "firebaseMessagingSenderId": process.env.FIREBASE_MESSAGING_SENDER_ID || "157245187258",
            "firebaseAppId": process.env.FIREBASE_APP_ID || "1:157245187258:web:47d0f9de2b16c57a9d8e83",
            "firebaseMeasurementId": process.env.FIREBASE_MEASUREMENT_ID || "G-PCY8813Y3Y",
            "razorpayKeyId": process.env.RAZORPAY_KEY_ID || "rzp_live_SA7bzzNDOrG4gw",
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
