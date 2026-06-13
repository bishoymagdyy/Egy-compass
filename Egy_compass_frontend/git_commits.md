# Git Commits Grouped by Feature (PowerShell Compatible)

Copy and paste these blocks directly into your PowerShell terminal.

### 1. Translations & Config
```powershell
git add "messages/ar.json" "messages/en.json" "messages/fr.json" "package-lock.json" ".gitignore" "README.md"
git commit -m "chore: initial translations, configs, and lock files"
```

### 2. Assets (Images & SVGs)
```powershell
git add "public/egypt_nile_river.png" "public/file.svg" "public/frame1_pyramid.png" "public/frame2_karnak.png" "public/frame3_islamic.png" "public/frame4_modern.png"
git commit -m "feat(assets): add core platform images and SVGs"

git add "public/globe.svg" "public/logo.svg" "public/next.svg" "public/vercel.svg" "public/window.svg" "app/favicon.ico"
git commit -m "feat(assets): add global icons and logos"

git add "public/landmarks/abu_simbel_temples.jpg" "public/landmarks/aswan_dam.jpg" "public/landmarks/cairo_citadel.jpg" "public/landmarks/colossi_of_memnon.JPG" "public/landmarks/egyptian_museum.jpg"
git commit -m "feat(assets): add landmark images part 1"

git add "public/landmarks/egyptian_museum.png" "public/landmarks/great_pyramid_of_giza.jpg" "public/landmarks/great_sphinx_of_giza.jpg" "public/landmarks/karnak.jpg" "public/landmarks/khan_el-khalili.jpg"
git commit -m "feat(assets): add landmark images part 2"

git add "public/landmarks/library_of_alexandria.jpg" "public/landmarks/library_of_alexandria.png" "public/landmarks/luxor_temple.jpg" "public/landmarks/mortuary_temple_of_hatshepsut.jpg" "public/landmarks/mount_sinai.jpg"
git commit -m "feat(assets): add landmark images part 3"

git add "public/landmarks/philae.jpg" "public/landmarks/ras_muhammad_national_park.png" "public/landmarks/siwa_oasis.jpg" "public/landmarks/temple_of_edfu.jpg" "public/landmarks/temple_of_kom_ombo.jpg"
git commit -m "feat(assets): add landmark images part 4"

git add "public/landmarks/valley_of_the_kings.jpg" "public/landmarks/white_desert_national_park.jpg"
git commit -m "feat(assets): add landmark images part 5"
```

### 3. Core App Routing
```powershell
git add "app/[locale]/page.js" "app/[locale]/error.js" "app/[locale]/not-found.js" "app/[locale]/[...rest]/page.js"
git commit -m "feat(routing): implement root pages and global error handling"

git add "app/[locale]/(auth)/layout.js" "app/[locale]/(auth)/login/page.js" "app/[locale]/(auth)/register/page.js" "app/[locale]/(auth)/forgot-password/page.js" "app/[locale]/(auth)/reset-password/page.js"
git commit -m "feat(routing): implement auth flow routes"

git add "app/[locale]/(auth)/verify-email/page.js" "app/[locale]/(dashboard)/layout.jsx" "app/[locale]/(dashboard)/profile/page.jsx" "app/[locale]/(dashboard)/profile/bookings/[id]/page.jsx"
git commit -m "feat(routing): implement profile dashboard routes"
```

### 4. Providers & Utilities
```powershell
git add "src/providers/AuthProvider.jsx" "src/providers/Providers.jsx" "src/providers/intl-provider.jsx" "src/providers/query-provider.jsx" "src/providers/theme-provider.jsx" "src/providers/toast-provider.jsx"
git commit -m "feat(core): implement global state and React providers"

git add "src/stores/authStore.js" "src/stores/localeStore.js" "src/utils/removeEmptyParams.js" "src/utils/timeSlots.js" "src/utils/upload.js" "src/lib/axios.js" "app/api/imagekit/auth/route.js"
git commit -m "feat(core): add global stores, utility functions, and imagekit api"
```

### 5. Shared Components (UI & Layout)
```powershell
git add "src/components/shared/layout/Footer.jsx" "src/components/shared/layout/HomeNavbar.jsx" "src/components/shared/ImageUploader.jsx" "src/components/shared/errors/NotFound.jsx"
git commit -m "feat(shared): implement base layouts and error components"

git add "src/components/shared/auth/AuthBackground.jsx" "src/components/shared/auth/AuthFooter.jsx" "src/components/shared/auth/AuthHeader.jsx" "src/components/shared/auth/AuthNavBar.jsx"
git commit -m "feat(shared): implement auth layout wrappers"

git add "src/components/shared/cards/GuideCard.jsx" "src/components/shared/cards/ItineraryCard.jsx" "src/components/shared/cards/LandmarkCard.jsx"
git commit -m "feat(shared): implement reusable display cards"

git add "src/components/shared/ui/BottomSheet.jsx" "src/components/shared/ui/ConfirmationDialog.jsx" "src/components/shared/ui/FilterAccordion.jsx" "src/components/shared/ui/GuideProfileModal.jsx"
git commit -m "feat(shared): implement modals and accordions"

git add "src/components/shared/ui/NotificationDropdown.jsx" "src/components/shared/ui/NotificationItem.jsx" "src/components/shared/ui/Pagination.jsx" "src/components/shared/ui/Table.jsx"
git commit -m "feat(shared): implement UI navigation tools"

git add "src/components/shared/ui/ReviewCard.jsx" "src/components/shared/ui/ReviewSummaryBar.jsx" "src/components/shared/ui/StarRating.jsx"
git commit -m "feat(shared): implement review UI components"
```

### 6. Auth Module
```powershell
git add "src/modules/auth/components/AuthLayout.jsx" "src/modules/auth/components/LoginForm.jsx" "src/modules/auth/components/RegisterForm.jsx" "src/modules/auth/components/VerifyEmailLayout.jsx"
git commit -m "feat(auth): implement auth forms part 1"

git add "src/modules/auth/components/ForgotPasswordForm.jsx" "src/modules/auth/components/ResetPasswordForm.jsx" "src/modules/auth/hooks/useAuth.js" "src/modules/auth/services/auth.service.js" "src/modules/auth/validators/auth.schema.js"
git commit -m "feat(auth): implement auth forms part 2 and services"
```

### 7. AI Module
```powershell
git add "src/modules/ai/components/AiChatInput.jsx" "src/modules/ai/components/AiChatWidget.jsx" "src/modules/ai/components/AiMessageBubble.jsx" "src/modules/ai/hooks/useAiChat.js" "src/modules/ai/services/ai.service.js"
git commit -m "feat(ai): implement intelligent chat widget and parser"
```

### 8. Home Module
```powershell
git add "src/modules/home/HomeModule.jsx" "src/modules/home/components/HeroSectionCinematicScroll.jsx" "src/modules/home/components/HeroSectionRealMap.jsx" "src/modules/home/components/RealMapCore.jsx" "src/modules/home/components/HowItWorks.jsx"
git commit -m "feat(home): implement dynamic hero sections and core map"

git add "src/modules/home/components/FeaturedItineraries.jsx" "src/modules/home/components/GuideSpotlight.jsx" "src/modules/home/components/TopDestinations.jsx" "src/modules/home/components/JoinUs.jsx" "src/modules/home/components/ThemeToggleFloat.jsx" "src/modules/home/components/AIShowcase.jsx"
git commit -m "feat(home): implement landing page content sections"

git add "src/modules/home/hooks/useGuides.js" "src/modules/home/hooks/useItineraries.js" "src/modules/home/hooks/useLandmarks.js" "src/modules/home/services/guide.service.js" "src/modules/home/services/itinerary.service.js" "src/modules/home/services/landmark.service.js"
git commit -m "feat(home): add home module data fetching hooks"
```

### 9. Explore Module (Landmarks)
```powershell
git add "app/[locale]/explore/page.js" "app/[locale]/explore/[slug]/page.js" "src/modules/explore/components/ExploreMap.jsx" "src/modules/explore/components/LandmarkFilters.jsx" "src/modules/explore/components/LandmarkGrid.jsx"
git commit -m "feat(explore): implement landmark discovery grid and map"

git add "src/modules/explore/components/LandmarkHero.jsx" "src/modules/explore/components/LandmarkInfo.jsx" "src/modules/explore/components/LandmarkGuides.jsx" "src/modules/explore/components/AvailabilityCalendar.jsx" "src/modules/explore/components/LandmarkReviews.jsx"
git commit -m "feat(explore): implement landmark details and guide booking"

git add "src/modules/explore/components/AddToItineraryModal.jsx" "src/modules/explore/components/SimilarLandmarks.jsx" "src/modules/explore/components/LoginRequiredModal.jsx" "src/modules/explore/hooks/useLandmarks.js" "src/modules/explore/services/landmark.service.js"
git commit -m "feat(explore): add explore utilities and services"
```

### 10. Checkout Module
```powershell
git add "app/[locale]/checkout/booking/page.js" "app/[locale]/checkout/callback/page.js" "src/modules/checkout/components/CheckoutClient.jsx" "src/modules/checkout/components/OrderSummaryPanel.jsx"
git commit -m "feat(checkout): implement checkout client and summary"

git add "src/modules/checkout/hooks/useCheckout.js" "src/modules/checkout/services/checkout.service.js" "src/modules/checkout/validators/checkout.schema.js"
git commit -m "feat(checkout): add payment processing hooks"
```

### 11. Itinerary Module
```powershell
git add "app/[locale]/itineraries/page.js" "app/[locale]/itineraries/[slug]/page.js" "src/modules/itinerary/components/discover/DiscoverClient.jsx" "src/modules/itinerary/components/discover/DiscoverFilters.jsx" "src/modules/itinerary/components/discover/DiscoverGrid.jsx" "src/modules/itinerary/components/discover/DiscoverHeader.jsx"
git commit -m "feat(itinerary): implement itinerary discovery pages"

git add "src/modules/itinerary/components/detail/ItineraryDetailClient.jsx" "src/modules/itinerary/components/detail/ItineraryDetailHero.jsx" "src/modules/itinerary/components/detail/ItineraryStopsList.jsx" "src/modules/itinerary/components/detail/ItinerarySummaryCard.jsx"
git commit -m "feat(itinerary): implement itinerary details view"

git add "src/modules/itinerary/components/manage/CreateItineraryModal.jsx" "src/modules/itinerary/components/manage/EditItineraryModal.jsx" "src/modules/itinerary/components/shared/ItineraryStatusBadge.jsx" "src/modules/itinerary/hooks/useItineraries.js" "src/modules/itinerary/services/itinerary.service.js"
git commit -m "feat(itinerary): add itinerary management and hooks"
```

### 12. Guides Module
```powershell
git add "app/[locale]/guides/page.js" "app/[locale]/guides/apply/page.js" "app/[locale]/guides/apply/error.jsx" "src/modules/guides/components/discover/GuideDirectoryClient.jsx" "src/modules/guides/components/discover/GuideCard.jsx"
git commit -m "feat(guides): implement guide directory"

git add "src/modules/guides/components/ApplyGuideModule.jsx" "src/modules/guides/components/ApplyGuideForm.jsx" "src/modules/guides/hooks/useGuide.js" "src/modules/guides/services/guide.service.js"
git commit -m "feat(guides): implement guide application flow"
```

### 13. Tourist Dashboard Module
```powershell
git add "src/modules/tourist/components/profile/TouristDashboardView.jsx" "src/modules/tourist/components/profile/IdentityCard.jsx" "src/modules/tourist/components/profile/BookingsTab.jsx" "src/modules/tourist/components/profile/ItinerariesTab.jsx" "src/modules/tourist/components/profile/GuideStatusTab.jsx"
git commit -m "feat(tourist): implement user profile tabs"

git add "src/modules/tourist/components/profile/ProfilePreferencesTab.jsx" "src/modules/tourist/components/profile/TravelPreferencesCard.jsx" "src/modules/tourist/components/profile/BookingDetailClient.jsx"
git commit -m "feat(tourist): implement preference management"

git add "src/modules/tourist/components/profile/booking-detail/BookingHeader.jsx" "src/modules/tourist/components/profile/booking-detail/BookingSummaryCard.jsx" "src/modules/tourist/components/profile/booking-detail/CancelPanel.jsx" "src/modules/tourist/components/profile/booking-detail/GuideInfo.jsx"
git commit -m "feat(tourist): implement granular booking details"

git add "src/modules/tourist/hooks/useTourist.js" "src/modules/tourist/services/tourist.service.js"
git commit -m "feat(tourist): add tourist services"
```

### 14. Notifications & Reviews Module
```powershell
git add "app/[locale]/notifications/page.js" "src/modules/notifications/components/NotificationsPage.jsx" "src/modules/notifications/components/NotificationsHeader.jsx" "src/modules/notifications/components/NotificationsFilter.jsx" "src/modules/notifications/components/NotificationsList.jsx"
git commit -m "feat(notifications): implement notification center"

git add "src/modules/notifications/components/components/NotificationsFilter.jsx" "src/modules/notifications/components/components/NotificationsHeader.jsx" "src/modules/notifications/components/components/NotificationsList.jsx" "src/modules/notifications/components/components/NotificationsPage.jsx" "src/modules/notifications/hooks/useNotifications.js" "src/modules/notifications/services/notifications.service.js"
git commit -m "feat(notifications): add notification sub-components and hooks"

git add "src/modules/review/components/WriteReviewModal.jsx" "src/modules/review/components/FlagReviewModal.jsx" "src/modules/review/hooks/useReviews.js" "src/modules/review/services/review.service.js"
git commit -m "feat(review): implement generic review system"
```

### 15. Cleanup
```powershell
git add "add_translations.js" "temp.html" "untracked.txt" "untracked-utf8.txt"
git commit -m "chore: add internal temp scripts"
```
