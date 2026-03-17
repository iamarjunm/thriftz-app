import { auth } from "@/lib/firebase";
import { sanityClient } from "@/lib/sanity";

/**
 * Get current authenticated user's UID
 * Throws error if user is not authenticated
 */
export async function getUid(): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");
  return String(user.uid);
}

/**
 * Ensure user profile document exists in Sanity
 * Creates profile if it doesn't exist, returns existing ID if it does
 */
export async function ensureUserProfileDocId(uid: string): Promise<string> {
  // First check if profile exists
  const existing = await sanityClient.fetch<{ _id: string } | null>(
    `*[_type == "userProfile" && uid == $uid][0]{ _id }`,
    { uid },
  );

  if (existing?._id) {
    return existing._id;
  }

  // Create new profile if it doesn't exist via backend create function
  const { sanityCreate } = await import('@/lib/sanity');
  const created = await sanityCreate("userProfile", {
    uid,
    fullName: auth.currentUser?.displayName || "User",
    email: auth.currentUser?.email || "",
    phone: "",
    joinedDate: new Date().toISOString(),
    monthlyListingsUsed: 0,
    monthlyProductAdsUsed: 0,
    lastListingReset: new Date().toISOString(),
    extraListingsPurchased: 0,
    cartItems: [],
  });

  return created._id;
}

/**
 * Get current user's profile document
 * Ensures document exists before fetching
 */
export async function getUserProfileDocument(uid: string): Promise<any> {
  const docId = await ensureUserProfileDocId(uid);
  return sanityClient.getDocument(docId);
}
