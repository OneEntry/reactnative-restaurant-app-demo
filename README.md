<p align="center">
    <img alt="React Native Template OneEntry" src="https://oe-restaurants.oneentry.cloud/cloud-static/files/project/block/8/image/restaurants_logo.png" width="180" />
</p>

<h1 align="center">
  OneEntry Restaurants: Booking & Delivery
</h1>

![expo](https://img.shields.io/badge/%20expo-%2057.0.7-blue) ![OneEntry](https://img.shields.io/badge/%20oneentry-%201.0.155-blue)

## Table of Contents

1. [Project Overview](#project-overview)
2. [Features](#features)
3. [Architecture](#architecture)
4. [Configuration](#configuration)
5. [Error handling](#error-handling)
6. [Detailed docs](#detailed-docs)
---

This mobile app📱demonstrates the power of [OneEntry CMS][oneentry] using [React Native][rn].
All content is managed through OneEntry, making it fully customizable to your needs.

The app delivers a complete restaurant experience: browse a flexible menu, use search and filters, add dishes to favorites or cart and book a table — all with server-side state for seamless cross-session usage.
Available on both Android and iOS.

| Catalog                                     | Restaurants                                       | Bookings                                    | Delivery                                   |
|---------------------------------------------|---------------------------------------------------|---------------------------------------------|--------------------------------------------|
| ![Home screen](assets/screenshots/home.png) | ![Catalog screen](assets/screenshots/catalog.png) | ![Order page](assets/screenshots/order.png) | ![Profile](assets/screenshots/profile.png) |

## Features

- 🔐 **Authentication & 2FA** – Sign up via email and other providers, with code-based activation
- 🛍️ **Menu Catalog** – Unlimited dishes, filters, and recommendations
- 💳 **Orders & Payments** – Secure checkout with **Stripe**, full order history
- 🛎️ **Booking & Delivery** – Built-in restaurant booking and food delivery
- 🔔 **Notifications** – Email, push via Firebase, and WebSocket alerts
- ⚙️ **State Management** – Powered by **Redux Toolkit**
- 📱 **Cross-Platform** – Built with **Expo Prebuild**, styled using **Tailwind (NativeWind)**
- 💬 **TypeScript** – Lightweight, beginner-friendly codebase

## Architecture

| File(s)                                 | Description                                             |
|-----------------------------------------|---------------------------------------------------------|
| `.env`                                  | Configuration file                                      |
| `/api`                                  | API methods and hooks definition                        |
| `/components`                           | Components used **directly on pages**                   |
| &nbsp;&nbsp;├─ `/auth`                  | Components for **auth pages** (login, registration)     |
| &nbsp;&nbsp;├─ `/content`               | Components for **content pages** (order creation, etc.) |
| &nbsp;&nbsp;│&nbsp;&nbsp;└─ `/delivery` | Components for the delivery block                       |
| &nbsp;&nbsp;│&nbsp;&nbsp;└─ `/booking`  | Components for the booking block                        |
| &nbsp;&nbsp;├─ `/shared`                | Reusable components used across **multiple pages**      |
| `/hooks`                                | Custom hooks                                            |
| `/app`                                  | Project structure and navigation with **expo-router**   |
| &nbsp;&nbsp;├─ `/auth`                  | Authentication screens (login, registration, etc.)      |
| &nbsp;&nbsp;├─ `/content`               | Content display/editing screens                         |
| &nbsp;&nbsp;│&nbsp;&nbsp;└─ `/delivery` | Delivery block screens                                  |
| &nbsp;&nbsp;│&nbsp;&nbsp;└─ `/booking`  | Booking block screens                                   |
| `/state`                                | **Redux Toolkit** slices and core reducers              |
| `/types`                                | TypeScript types                                        |
| `/utils`                                | Helper functions                                        |
| `/assets`                               | App-required media and content                          |
| `/constants`                            | Shared constant values used across the app              |

### Key Principles

#### **Separation of Concerns**
- **Auth-related** and **content-related** logic/components are strictly separated to avoid ambiguity.
- **Navigation** and **routing** (`/app`) built with **expo-router** and has file based structure.

#### **Component-Driven Design**
- Components are nested under domain-specific folders (e.g., `components/content/Cart/CartList.tsx`).
- **Example**:
- (delivery)/cart → components/content/delivery/CartList.tsx

#### **Shared Resources**
- Reusable components/hooks are isolated in `/shared` folders (e.g., `components/shared/Rating`).

## Configuration

### Step 1. Set Up the Project

1. **Environment variables.**
   Copy the provided template and fill in your OneEntry credentials:
   ```bash
   cp .env.example .env
   ```
   Then open `.env` and set:
   - `EXPO_PUBLIC_API_URL` — base URL of your OneEntry instance (e.g. `https://your-project.oneentry.cloud`).
   - `EXPO_PUBLIC_API_KEY` — the application JWT (App token) for that instance.

   Both values are available in the OneEntry dashboard under *Settings → API* for your project.

2. **Firebase (push notifications).**
   Push delivery uses Firebase Cloud Messaging via `@react-native-firebase/*`. You need to provide your own Firebase project credentials — they are **not** shipped in this repo.

   1. Create a Firebase project at <https://console.firebase.google.com/>.
   2. Add an Android app (package name `com.example.rnrestaurants`, or your own — see step 3) and download `google-services.json`. Place it in the project root.
   3. Add an iOS app (bundle identifier `com.example.rnrestaurants`, or your own) and download `GoogleService-Info.plist`. Place it in the project root.

   Both files are referenced in `app.json` (`android.googleServicesFile`, `ios.googleServicesFile`) and are `.gitignore`d by default. See the [Push Notifications Documentation][doc-push] for the full Firebase / APNs setup, including certificate upload.

3. **`app.json`** — optional customization.
   Change `name`, `slug`, `scheme`, `ios.bundleIdentifier` and `android.package` to your own values before publishing. See the [Expo config reference](https://docs.expo.dev/versions/latest/config/app/) for details.

### Step 2. Install dependencies

Install project dependencies using **yarn**.

```bash
yarn install
```

To verify your project is set up correctly, use the following Expo command:

```bash
npx expo-doctor
```

This will identify any configuration issues and ensure your environment is properly configured for development.

To run the app with Expo Prebuild, use the following commands:

> **Note**: This app requires native dependencies and will not work with Expo Go.

**Android:**

```bash
npx expo run:android
```

**iOS:**

```bash
npx expo run:ios
```

Running the app with Expo Prebuild will create dedicated android and ios folders in your project for native code.

After completing all these steps, your app should run correctly. 
If you encounter any issues, we've created a guide to help you troubleshoot common errors.

## Error handling

First, try running doctor with the following command to check for any issues:

```bash
npx expo-doctor
```

If you encounter **errors with AndroidManifest.xml** during an Android build, try updating the `<meta-data>` tags in your [AndroidManifest.xml](./android/app/src/main/AndroidManifest.xml) as follows:

Old:

```bash
<meta-data android:name="com.google.firebase.messaging.default_notification_channel_id" android:value="default"/>
<meta-data android:name="com.google.firebase.messaging.default_notification_color" android:resource="@color/notification_icon_color"/>
<meta-data android:name="com.google.firebase.messaging.default_notification_icon" android:resource="@drawable/notification_icon"/>
```

New:

```bash
<meta-data tools:replace="android:value" android:name="com.google.firebase.messaging.default_notification_channel_id" android:value="default"/>
<meta-data tools:replace="android:resource" android:name="com.google.firebase.messaging.default_notification_color" android:resource="@color/notification_icon_color"/>
<meta-data tools:replace="android:resource" android:name="com.google.firebase.messaging.default_notification_icon" android:resource="@drawable/notification_icon"/>
```

For iOS, ensure you are using the **latest version of Xcode and iOS**.

## Detailed docs!

This is the central hub for all documentation. Below are links to specific sections.

#### Authorization
- [Authorization Documentation](./documentations/Authorization.md)
- Covers login, sign-up, token management, and account activation.

#### Orders
- [Delivery Documentation](./documentations/Delivery.md)
- [Booking Documentation](./documentations/Booking.md)
- Details order creation, tracking, and transaction handling for the delivery and booking flows.

#### Events
- [Events Documentation](./documentations/Events.md)
- Explains real-time updates and event triggers.

#### State
- [State Documentation](./documentations/UserState.md)
- Describes user state management and synchronization.

---

In case of any issues or questions, you can post:
[GitHub discussion for React Native][discussion]

[oneentry]: https://oneentry.cloud/
[rn]: https://reactnative.dev
[oneentry-sdk]: https://www.npmjs.com/package/oneentry
[discussion]: https://oneentry.cloud/
[expo]: https://expo.dev/
[nativewind]: https://www.nativewind.dev/
[stripe]: https://stripe.com/
[eas]: https://expo.dev/eas
[doc]: https://doc.oneentry.cloud/
[doc-push]: https://doc.oneentry.cloud/docs/events/introduction

