[← Back to README][readme-link]

# About Booking

The **Booking** module allows users to reserve a table at any restaurant within the network. It provides detailed information about each restaurant, including its location, and allows users to manage their bookings.

Restaurants are created using the **Pages** module from **OneEntry CMS**, and bookings are represented as **Orders** with specific attributes. The **Events** module is also used to notify users about any changes to their bookings.

The user account is shared between the **Delivery** and **Booking** modules and is implemented using the **Users** module from OneEntry.

Upon launching the app, users can:

- Explore the restaurant network.
- View all restaurant locations on the map.
- Tap on a restaurant card to see detailed information.

---

## Initialize Booking

To book a table, users must fill out the form provided by the **[BookingForm]** component, which is implemented using **[Formik][formik-link]**.

> ℹ️ Note: The **[SelectDateTime]** component is used to select the booking date and time. It is based on the powerful `timeInterval` attribute, which is fully configurable via the CMS.

After filling out the form and clicking the **[CreateBookingButton]**, the user is redirected to the deposit payment page required to confirm the reservation. **Stripe** is available as a payment option.

---

## Payment Process with Stripe

When **Stripe** is selected as the payment method:

- The app redirects to the **[stripe_payment]** screen.
- A Stripe payment URL is loaded inside a WebView.
- The app monitors the payment status in real time.
- Based on the payment result, the user is redirected to the appropriate screen (success or failure).

---

## Finalizing Booking Creation

Once the booking is placed and payment is confirmed, users can track the status of their reservation.

For more information, see the [Event Documentation][events-doc-link].


[readme-link]: ../README.md
[events-doc-link]: Events.md
[formik-link]: https://formik.org/
[BookingForm]: ../components/content/booking/CreateBooking/BookingForm.tsx
[CreateBookingButton]: ../components/content/booking/CreateBooking/CreateBookingButton.tsx
[SelectDateTime]: ../components/content/booking/CreateBooking/SelectDateTime.tsx
[stripe_payment]: ../app/(booking)/stripe_payment.tsx
