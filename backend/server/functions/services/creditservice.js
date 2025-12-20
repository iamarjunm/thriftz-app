// services/creditService.js

const { CREDIT_RULES } = require('../config/creditrules');
const { CREDIT_TYPES } = require('../config/creditTypes');
const { sanityClient } = require('../config/sanity');


async function applyCredits({ firebaseUID, action, meta = {} }) {
  if (!firebaseUID || !action) {
    throw new Error('Missing required fields');
  }

  // 🔹 FETCH USER
  const user = await sanityClient.fetch(
    `*[_type=="userProfile" && uid==$uid][0]{
      _id,
      totalCredits,
      lifetimeCreditsEarned,
      creditsHistory
    }`,
    { uid: firebaseUID }
  );

  if (!user) {
    throw new Error('User not found');
  }

  const userId = user._id;
  const referenceId = meta.referenceId || '';

  // 🔹 IDEMPOTENCY CHECK
  if (referenceId) {
    const alreadyCredited = await sanityClient.fetch(
      `*[_type=="userProfile" && _id==$userId &&
        count(creditsHistory[referenceId==$ref]) > 0][0]{
          totalCredits,
          lifetimeCreditsEarned
        }`,
      { userId, ref: referenceId }
    );

    if (alreadyCredited) {
      return {
        alreadyCredited: true,
        totalCredits: alreadyCredited.totalCredits,
        lifetimeCreditsEarned: alreadyCredited.lifetimeCreditsEarned
      };
    }
  }

  // 🔹 CREDIT CALCULATION
  let coins = 0;
  let type = CREDIT_TYPES.OTHER;
  let description = meta.description || '';

  switch (action) {
    case 'signup':
      coins = CREDIT_RULES.SIGNUP;
      type = CREDIT_TYPES.SIGNUP;
      description = 'Signup Bonus';
      break;

    case 'referral':
      if (!meta.role) throw new Error('Referral role missing');

      coins =
        meta.role === 'referrer'
          ? CREDIT_RULES.REFERRAL.REFERRER
          : CREDIT_RULES.REFERRAL.NEW_USER;

      type = CREDIT_TYPES.REFERRAL;
      description =
        meta.role === 'referrer'
          ? 'Referral bonus (referrer)'
          : 'Referral bonus (new user)';
      break;

    case 'purchase':
      if (!meta.amount) throw new Error('Purchase amount missing');

      coins = Math.floor(meta.amount * CREDIT_RULES.PURCHASE_PERCENT);
      type = CREDIT_TYPES.PURCHASE;
      description = `Credits for purchase of amount ${meta.amount}`;
      break;

    case 'activity':
      if (!meta.activityType) throw new Error('Activity type missing');

      type = CREDIT_TYPES.ACTIVITY;

      if (meta.activityType === 'first_listing') {
        coins = CREDIT_RULES.FIRST_LISTING;
        description = 'Credits for the first listing';
      } else if (meta.activityType === 'listing_success') {
        coins = CREDIT_RULES.LISTING_SUCCESS;
        description = 'Credits for successful listing';
      } else if (meta.activityType === 'likes') {
        if (!meta.likesCount) throw new Error('Likes count missing');

        const likeUnits = Math.floor(
          meta.likesCount / CREDIT_RULES.LIKES.COUNT
        );
        coins = likeUnits * CREDIT_RULES.LIKES.COINS;
        description = `Credits for receiving ${meta.likesCount} likes`;
      } else {
        throw new Error('Unknown activity type');
      }
      break;

    default:
      throw new Error('Invalid action');
  }

  if (coins <= 0) {
    throw new Error('No credits to add');
  }

  // 🔹 HISTORY ENTRY
  const historyEntry = {
    _key: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    date: new Date().toISOString(),
    amount: coins,
    type,
    description,
    referenceId
  };

  // 🔹 SANITY TRANSACTION
  await sanityClient
    .transaction()
    .patch(userId, patch =>
      patch
        .setIfMissing({
          totalCredits: 0,
          lifetimeCreditsEarned: 0,
          creditsHistory: []
        })
        .inc({
          totalCredits: coins,
          lifetimeCreditsEarned: coins
        })
        .append('creditsHistory', [historyEntry])
    )
    .commit();

  // 🔹 FETCH UPDATED BALANCE
  const updatedUser = await sanityClient.fetch(
    `*[_type=="userProfile" && _id==$userId][0]{
      totalCredits,
      lifetimeCreditsEarned
    }`,
    { userId }
  );

  return {
    coinsAdded: coins,
    totalCredits: updatedUser.totalCredits,
    lifetimeCreditsEarned: updatedUser.lifetimeCreditsEarned
  };
}

module.exports = { applyCredits };
