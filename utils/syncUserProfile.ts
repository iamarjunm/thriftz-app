import Constants from 'expo-constants';
import type { User as FirebaseUser } from 'firebase/auth';

const API_URL = Constants.expoConfig?.extra?.apiUrl;
const SANITY_PROJECT_ID = Constants.expoConfig?.extra?.sanityProjectId;
const SANITY_DATASET = Constants.expoConfig?.extra?.sanityDataset;
const SANITY_API_VERSION = Constants.expoConfig?.extra?.sanityApiVersion;

// Track ongoing sync operations to prevent duplicates
const syncingUsers = new Set<string>();
const syncedUsers = new Map<string, number>(); // uid -> timestamp
const SYNC_COOLDOWN = 5000; // 5 seconds cooldown between syncs for same user

export async function syncUserProfile(user: FirebaseUser, collegeId?: string) {
  const uid = user.uid;
  const fullName = user.displayName || '';
  const email = user.email || '';

  // Check if sync is already in progress for this user
  if (syncingUsers.has(uid)) {
    console.log('Sync already in progress for user:', uid);
    return;
  }

  // Check if user was recently synced (within cooldown period)
  const lastSyncTime = syncedUsers.get(uid);
  if (lastSyncTime && Date.now() - lastSyncTime < SYNC_COOLDOWN) {
    console.log('User recently synced, skipping:', uid);
    return;
  }

  // Mark user as syncing
  syncingUsers.add(uid);

  try {
    // Query Sanity directly to check if user profile exists
    const query = `*[_type == "userProfile" && uid == $uid][0]`;
    const sanityUrl = `https://${SANITY_PROJECT_ID}.api.sanity.io/v${SANITY_API_VERSION}/data/query/${SANITY_DATASET}?query=${encodeURIComponent(query)}&$uid="${uid}"`;
    
    const checkResponse = await fetch(sanityUrl);
    const checkData = await checkResponse.json();
    
    if (checkData.result) {
      // Profile exists - update only if data has changed
      const existingProfile = checkData.result;
      
      const updateData: any = {};
      if (fullName && fullName !== existingProfile.fullName) {
        updateData.fullName = fullName;
      }
      if (email && email !== existingProfile.email) {
        updateData.email = email;
      }
      
      // Only update if there are changes
      if (Object.keys(updateData).length > 0) {
        await fetch(`${API_URL}/sanity/patch/${existingProfile._id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ updates: updateData }),
        }).catch((error) => {
          console.warn('Failed to update profile in Sanity:', error);
        });
      }
    } else {
      // Profile doesn't exist - create new one
      const newProfileData: any = {
        _type: 'userProfile',
        uid: uid,
        fullName: fullName || '',
        email: email || '',
        phone: null,
        bio: '',
        socialLinks: [],
        joinedDate: new Date().toISOString(),
        monthlyListingsUsed: 0,
        monthlyProductAdsUsed: 0,
        lastListingReset: new Date().toISOString(),
        isAdmin: false,
      };

      // Add college reference if provided
      if (collegeId) {
        newProfileData.college = {
          _type: 'reference',
          _ref: collegeId,
        };
      }

      await fetch(`${API_URL}/sanity/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentType: 'userProfile',
          documentData: newProfileData,
        }),
      }).catch((error) => {
        console.warn('Failed to create profile in Sanity:', error);
      });
    }

    // Mark as synced
    syncedUsers.set(uid, Date.now());
  } catch (error) {
    console.error('Error syncing user profile:', error);
    // Don't throw - allow auth to continue
  } finally {
    // Remove from syncing set
    syncingUsers.delete(uid);
  }
}
