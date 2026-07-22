# RN Restaurants — User Guide

Audience: someone using the **RN Restaurants** mobile app on iOS or Android.

## What you can do

- Browse a restaurant menu (dishes, categories, promotions, blog posts).
- Add items to a cart and place a **delivery order** with time slot, address and phone.
- **Book a table** at one of the network's restaurants: pick a location, date/time and guests.
- Sign up / sign in, verify your email with a one-time code, reset a forgotten password.
- Manage your profile (name, phone, delivery address).
- Pay for orders / bookings via Stripe (opens as an in-app web view).
- Receive push notifications when the status of your order or booking changes.

---

## Screens catalog

The app is split into three top-level sections (route groups). The first screen you see is the **entry splash**; from there you jump into Delivery or Booking. Auth is a separate flow shown when the app needs you to log in.

### Root

| Route | Screen | What you see |
|---|---|---|
| `app/index.tsx` | Entry / splash | Restaurant background, logo, tap-through to Delivery menu or Booking. |
| `app/+not-found.tsx` | 404 | Fallback if a link points at an unknown route. |
| `app/stripe_payment.tsx` | Stripe checkout | Full-screen web view hosting the Stripe checkout page. On completion, redirects to the corresponding success/failure "message" screen. |

### Auth — `app/(auth)/`

| Route | User sees |
|---|---|
| `(auth)/index.tsx` | "Choose sign in / sign up" chooser with the restaurant logo and marketing copy. |
| `(auth)/sign_in.tsx` | Email + password fields, **Sign in** button, "Forgot password?" link, "Create account" secondary button. |
| `(auth)/sign_up.tsx` | Registration form driven by the OneEntry `user` form (name, email, password, phone). |
| `(auth)/otp_screen.tsx` | 6-digit numeric OTP input with an on-screen keypad. Used for both account activation after sign-up and password reset. |

### Delivery — `app/(delivery)/`

The Delivery group has a persistent bottom tab bar (menu / cart / orders / profile) and a shared header.

| Route | User sees |
|---|---|
| `(delivery)/menu.tsx` | Main menu. Search bar, category filter badges, curated blocks of products, promo/blog cards. When search or filters are active, switches into a flat catalog with pagination. |
| `(delivery)/product/[id].tsx` | Single product page: images, description, price, add-to-cart controls, "You may also like" (`similar_dishes` block). |
| `(delivery)/blog/[id].tsx` | Article/blog post page (placeholder). |
| `(delivery)/cart.tsx` | List of items currently in cart with quantity controls. **Proceed to checkout** button. |
| `(delivery)/checkout.tsx` | Ordered list of products with prices, subtotal / delivery / total summary, **Continue** button. |
| `(delivery)/create_order.tsx` | Time slot picker, address / floor / flat, phone, comment, payment method selector, **Place order** button. |
| `(delivery)/message.tsx` | Post-payment confirmation for delivery orders. Shows order number, items, "Order confirmed" message. If payment failed, shows an error banner. |
| `(delivery)/orders.tsx` | Orders history (currently a stub). |
| `(delivery)/profile.tsx` | Profile screen (currently a stub; the actual profile UI is opened from the tab bar as a bottom-sheet modal — see `components/content/delivery/ProfileModal/`). |
| `(delivery)/go_to_booking.tsx` | Cross-navigation tab entry that jumps to the Booking section. |

### Booking — `app/(booking)/`

Also has its own bottom tab bar and shared header.

| Route | User sees |
|---|---|
| `(booking)/restaurants.tsx` | Overview info block + list of restaurants of the network. Tap a restaurant to select it (shows on the map / info card). |
| `(booking)/create_booking.tsx` | Booking form: pick restaurant, date, time slot, number of guests, contact fields. |
| `(booking)/submit_booking.tsx` | Booking summary, payment method selector, **Submit booking** button. |
| `(booking)/message.tsx` | Post-payment confirmation for a booking (same layout as delivery message screen, but scoped to `booking_order`). |

---

## Auth flow, step by step

1. **Open the app**. If no session is cached in MMKV, the entry screen prompts you to continue as guest or log in.
2. **Sign up** (`(auth)/sign_up`):
   - Fill in the form (fields are pulled dynamically from OneEntry form marker `user`).
   - Tap **Create account**. The backend sends an activation OTP to your email.
   - You are redirected to `otp_screen` with `event=activate`.
3. **Activate** (`(auth)/otp_screen`):
   - Enter the 6-digit code. On success the app automatically signs you in with the email/password you just registered and lands you on the delivery menu.
4. **Sign in** (`(auth)/sign_in`):
   - Enter email + password → tap **Sign in**. On success you're taken to the tab you originally intended (default: delivery menu).
   - If the backend replies "User is not activated", the app automatically opens the OTP screen again.
5. **Forgot password**:
   - Tap **Reset password** on the sign-in screen.
   - Enter your email, receive an OTP (event marker `generate_otp`).
   - Enter the OTP on `otp_screen` with `event=reset`.
   - You're forwarded to `new_password` where you set a new password. The OneEntry event marker used is `otp` (see `api/methods/AuthRTKApi.ts:143`).
6. **Log out** — from the profile modal in the delivery tabs.

---

## Ordering flow (Delivery)

1. **Menu** — search or filter, tap a product card.
2. **Product page** — pick modifiers/quantity, **Add to cart**.
3. **Cart** — review items, adjust quantities, **Checkout**.
4. **Checkout** — see totals with delivery fees.
5. **Create order** — fill in delivery time slot, address, phone, comment, choose payment method.
6. **Stripe** (if online payment) — pay in the embedded web view.
7. **Message** — see your order number and confirmation, or an error message.

Cart and in-flight order state persist in MMKV so a killed app resumes where you left it.

---

## Booking flow

1. **Restaurants list** — pick a restaurant. Selecting one drives the map/info card.
2. **Create booking** — pick date, time slot (15-minute intervals — see `BookingForm.tsx:70`), guests, any extra fields (form marker `booking_order`).
3. **Submit booking** — see the summary, pick payment method.
4. **Stripe** — pay for the booking deposit if required.
5. **Message** — booking confirmation with items and reservation ID.

---

## Push notifications

- On first launch the app asks for notification permission and registers an FCM token with the OneEntry backend (`api.Users.addFCMToken`, see `state/contexts/AuthContext.tsx:34`).
- Notifications are fired from the backend when the status of an order or booking changes (order accepted, ready, delivered; booking confirmed / reminder).
- The app listens with `expo-notifications`. When the app is in the foreground the notification is re-scheduled locally so it still appears as a system banner (see `hooks/useNotifications.ts:41`).
- A WebSocket channel (`hooks/useOrderSocket.tsx`) refetches orders in real time when the backend broadcasts a `notification` event containing an `order` payload.
