import Constants from "expo-constants";
import type { User as FirebaseUser } from "firebase/auth";

const SANITY_PROJECT_ID = Constants.expoConfig?.extra?.sanityProjectId;
const SANITY_DATASET = Constants.expoConfig?.extra?.sanityDataset;
const SANITY_API_VERSION = Constants.expoConfig?.extra?.sanityApiVersion;
const SANITY_TOKEN = Constants.expoConfig?.extra?.sanityToken || "skjrxgsL8YXlkxiwYXTISMRU3FLKyeGSboaLyd9ZnnFcdfP3EPrs750y3vaOilG8GxOcQEd8E7epCuDOeRD9T5oopG0H8gupZKwfyRAp46anXfxdkiL9Twx4cqK1hEmqyVZnNkb05D3hKbIqPM2v83SKQALjTsKKPJ5KVVD6igX6R3ZWDzX0";

// Track ongoing sync operations to prevent duplicates
const syncingUsers = new Set<string>();

export async function syncUserProfile(user: FirebaseUser, collegeId?: string) {
  const uid = user.uid;
  const fullName = user.displayName || "";
  const email = user.email || "";

  // console.log("===== STARTING SANITY SYNC =====");
  // console.log("UID:", uid);
  // console.log("Full Name:", fullName);
  // console.log("Email:", email);
  // console.log("College ID:", collegeId);
  // console.log("Project ID:", SANITY_PROJECT_ID);
  // console.log("Dataset:", SANITY_DATASET);
  // console.log("API Version:", SANITY_API_VERSION);
  // console.log("Has Token:", !!SANITY_TOKEN);
  // console.log("===================================");

  // Validate required data
  if (!uid) {
    throw new Error("Cannot sync: UID is missing");
  }

  if (!fullName || !email) {
    throw new Error("Cannot sync: fullName or email is missing");
  }

  if (!collegeId) {
    throw new Error("Cannot sync: collegeId is required");
  }

  const missingConfig = [];
  if (!SANITY_PROJECT_ID) missingConfig.push("sanityProjectId");
  if (!SANITY_DATASET) missingConfig.push("sanityDataset");
  if (!SANITY_API_VERSION) missingConfig.push("sanityApiVersion");
  if (!SANITY_TOKEN) missingConfig.push("sanityToken");

  if (missingConfig.length > 0) {
    throw new Error(`Sanity config is incomplete in app.json. Missing: ${missingConfig.join(", ")}`);
  }

  // Check if sync is already in progress
  if (syncingUsers.has(uid)) {
    // console.log("❌ Sync already in progress for user:", uid);
    throw new Error("Sync already in progress");
  }

  syncingUsers.add(uid);

  try {
    // Step 1: Query to check if profile exists
    // console.log("Step 1: Checking if profile exists...");
    const query = `*[_type == "userProfile" && uid == $uid][0]`;

    // Build URL with query parameters properly - uid needs to be quoted as a JSON string
    const queryParams = new URLSearchParams();
    queryParams.append("query", query);
    queryParams.append("$uid", `"${uid}"`); // Quote the uid as a JSON string

    const queryUrl = `https://${SANITY_PROJECT_ID}.api.sanity.io/v${SANITY_API_VERSION}/data/query/${SANITY_DATASET}?${queryParams.toString()}`;

    // console.log("Query URL:", queryUrl);
    // console.log("Query:", query);
    // console.log("UID param:", uid);

    const checkResponse = await fetch(queryUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!checkResponse.ok) {
      console.error(
        "Query response not OK:",
        checkResponse.status,
        checkResponse.statusText,
      );
      const errorText = await checkResponse.text();
      console.error("Error response:", errorText);
      throw new Error(
        `Query failed: ${checkResponse.statusText} - ${errorText}`,
      );
    }

    const checkData = await checkResponse.json();
    // console.log("Query result:", checkData);

    if (checkData.result && checkData.result._id) {
      // Profile exists - UPDATE IT
      // console.log("✓ Profile exists, updating...");
      const existingId = checkData.result._id;

      const updateData: any = {
        fullName,
        email,
        college: {
          _type: "reference",
          _ref: collegeId,
        },
      };

      // console.log("Update payload:", updateData);
      // console.log("College reference structure:", JSON.stringify(updateData.college, null, 2));

      const mutateUrl = `https://${SANITY_PROJECT_ID}.api.sanity.io/v${SANITY_API_VERSION}/data/mutate/${SANITY_DATASET}`;
      const mutations = [
        {
          patch: {
            id: existingId,
            set: updateData,
          },
        },
      ];

      // console.log("Mutation URL:", mutateUrl);
      // console.log("Mutations:", JSON.stringify(mutations, null, 2));

      const updateResponse = await fetch(mutateUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${SANITY_TOKEN}`,
        },
        body: JSON.stringify({ mutations }),
      });

      const updateResult = await updateResponse.json();

      if (!updateResponse.ok) {
        console.error("❌ Update failed:", updateResponse.status);
        console.error("Update error response:", updateResult);
        throw new Error(
          `Update failed: ${updateResult.message || updateResponse.statusText}`,
        );
      }

      // console.log("✅ Profile updated successfully:", updateResult);
    } else {
      // Profile doesn't exist - CREATE IT
      // console.log("✓ Profile does not exist, creating new one...");

      const newProfile: any = {
        _type: "userProfile",
        uid,
        fullName,
        email,
        college: {
          _type: "reference",
          _ref: collegeId,
        },
        phone: null,
        bio: "",
        socialLinks: [],
        joinedDate: new Date().toISOString(),
        monthlyListingsUsed: 0,
        monthlyProductAdsUsed: 0,
        lastListingReset: new Date().toISOString(),
        extraListingsPurchased: 0,
        totalCredits: 0,
        lifetimeCreditsEarned: 0,
        creditsHistory: [],
        hasCreatedFirstListing: false,
        isAdmin: false,
      };

      console.log("Create payload:", newProfile);
      console.log("College reference structure:", JSON.stringify(newProfile.college, null, 2));

      const mutateUrl = `https://${SANITY_PROJECT_ID}.api.sanity.io/v${SANITY_API_VERSION}/data/mutate/${SANITY_DATASET}`;
      const mutations = [
        {
          create: newProfile,
        },
      ];

      console.log("Mutation URL:", mutateUrl);
      console.log("Mutations:", JSON.stringify(mutations, null, 2));

      const createResponse = await fetch(mutateUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${SANITY_TOKEN}`,
        },
        body: JSON.stringify({ mutations }),
      });

      const createResult = await createResponse.json();

      if (!createResponse.ok) {
        console.error("❌ Create failed:", createResponse.status);
        console.error("Create error response:", createResult);
        throw new Error(
          `Create failed: ${createResult.message || createResponse.statusText}`,
        );
      }

      console.log("✅ Profile created successfully:", createResult);

      if (createResult.results && createResult.results[0]) {
        console.log("Created document ID:", createResult.results[0]._id);
      }
    }

    console.log("===== SYNC COMPLETED SUCCESSFULLY =====");
  } catch (error) {
    console.error("===== SYNC FAILED =====");
    console.error("Error:", error);
    syncingUsers.delete(uid);
    throw error; // Re-throw so signup knows it failed
  }

  syncingUsers.delete(uid);
}
