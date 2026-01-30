# Review System Test Checklist

## ✅ Completed Components

### 1. StarRating Component
- ✅ Created at `/components/ui/StarRating.tsx`
- ✅ Supports read-only and interactive modes
- ✅ Customizable size and colors

### 2. MiniStoreCarousel Enhancement
- ✅ Updated to show ratings when `showRatings={true}`
- ✅ Displays star ratings and review counts
- ✅ Increased card height for ratings

### 3. StoreCard Enhancement
- ✅ Added `showReviewStats` prop
- ✅ Integrates with `useStoreReviewStats` hook
- ✅ Shows real rating and review count

### 4. Review Submission Screen
- ✅ Created at `/app/store/[id]/review.tsx`
- ✅ Complete review submission flow
- ✅ Integrates with existing AddReviewModal

### 5. StoreReviewsSection Component
- ✅ Created at `/components/mini-stores/StoreReviewsSection.tsx`
- ✅ Complete reviews display section
- ✅ Rating distribution, review list, write review buttons

### 6. Supporting Hooks
- ✅ `useStoreReviewStats` - Fetches store review statistics
- ✅ Enhanced `useMiniStoreReviews` - Already existed

## 🔧 Integration Points

### Store Detail Page (`/app/store/[slug].tsx`)
- ⚠️ Needs integration with StoreReviewsSection
- ⚠️ Remove old review code and use new component

### Mini Store Listings
- ✅ StoreCard can show reviews with `showReviewStats={true}`
- ✅ MiniStoreCarousel can show ratings with `showRatings={true}`

## 🧪 Testing Steps

### 1. Backend API Testing
```bash
# Test review stats endpoint
curl "https://mujthriftz.in/api/reviews?targetId=STORE_ID&reviewType=store&stats=true"

# Test reviews list endpoint  
curl "https://mujthriftz.in/api/reviews?targetId=STORE_ID&reviewType=store&limit=10"
```

### 2. Frontend Component Testing
- Test StoreCard with review stats
- Test MiniStoreCarousel with ratings
- Test review submission flow
- Test StoreReviewsSection display

### 3. Integration Testing
- Navigate to store detail page
- Submit a review
- Verify review appears after approval
- Test rating updates across components

## 🚀 Deployment Notes

1. **Environment Variables**: Ensure `EXPO_PUBLIC_API_URL` is set
2. **Backend Routes**: Review routes must be deployed and accessible
3. **CORS**: Backend should allow requests from the app
4. **Review Approval**: Reviews require admin approval before appearing

## 📱 User Flow

1. User browses mini stores → sees ratings in carousel/cards
2. User taps store → sees store details with review stats
3. User taps reviews tab → sees StoreReviewsSection
4. User taps "Write Review" → navigates to review submission screen
5. User submits review → goes to admin for approval
6. Once approved → review appears across all store interfaces

## 🔍 Known Issues

- Store detail page integration needs completion
- Some imports may need verification
- Review approval workflow testing needed
