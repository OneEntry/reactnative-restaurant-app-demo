[← Back to README][readme-link]

# About Delivery

The **Delivery** module of the app allows users to interact with the restaurant menu, add items to the cart, manage the cart and favorites, and place orders. All of this is powered by **OneEntry CMS**, using modules such as Catalog, Orders, Events, and more.

The **catalog** is structured using catalog pages, where each page represents a dish category (e.g., Pizza, Salads, Soups, etc.). Dishes are stored within these categories. Users can interact with them using the cart and favorites functionality. More details can be found in the [User State Documentation][user-state-link].

To place an order, the **Orders** module of OneEntry is used. More details: [OneEntry Orders Documentation][orders-doc-link].

Let’s walk through the order process step by step:

1. **Order Initialization** – An order is generated based on the contents of the user’s cart.
2. **Delivery Setup** – The user specifies delivery preferences and provides required shipping details (e.g., address, date, and time).
3. **Payment via Stripe** – The user completes payment via Stripe, and the order is created.

Each component involved in this process includes detailed JSDoc annotations.

---

## Order Initialization

On the `[create_order]` screen, several components handle order `formData`, payment method selection, and the order submission button.

- Users can select a preferred delivery time. Available dates and time slots are fully configurable via the CMS using the `timeInterval` attribute.
   - See the **[SelectTimeForOrder]** component and the **[useGetSchedule]** hook for more details.
- The **[CreateOrderButton]** component handles order submission. When clicked, it sends a request to create an order.
   - Upon a successful request, the user is redirected to the payment screen via a WebView.

---

## Payment Process with Stripe

When **Stripe** is selected as the payment method:

- The app redirects to the `[stripe_payment]` screen.
- A Stripe payment URL is loaded inside a WebView.
- The app monitors the payment status in real time.
- Based on the payment result, the user is redirected to the appropriate screen (success or failure).

---

## Finalizing Order Creation

Once the order is placed and payment is confirmed, users can track their order status.

For more information, see the [Event Documentation][events-doc-link].

[readme-link]: ../README.md
[user-state-link]: UserState.md
[orders-doc-link]: https://doc.oneentry.cloud/docs/category/orders
[events-doc-link]: Events.md
