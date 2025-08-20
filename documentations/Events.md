[← Back to README][readme-link]

# Events Documentation

## What Are Events?

Events are used to notify users about changes in specific entities or processes in the restaurant application. Notifications are delivered via **Push Notifications** and **WebSocket** connections to provide real-time updates about orders, bookings, and other important activities. Learn more: [OneEntry Events Documentation][events-doc-link].

---

## How Events Work

### 1. **Subscription Types**
- **Automatic Subscriptions**: Some events are subscribed to automatically when users perform certain actions (e.g., placing orders, making bookings).
- **Manual Subscriptions**: Others require explicit subscription via OneEntry API (e.g., product availability notifications).

### 2. **Event Categories**

**Order Events**:
- Order status updates (confirmed, preparing, delivered)

**Booking Events**:
- Booking modifications or cancellations

---

## Notification Handling

### **Push Notifications**
Push notifications are managed by the **[useNotifications]** hook:

- **Registration**: Automatically registers FCM tokens when users sign in
- **Integration**: Called within **[AuthContext]** to ensure consistent notification handling
- **Delivery**: Notifications appear even when the app is closed or in background
- **Token Management**: FCM tokens are sent to OneEntry via `api.Users.addFCMToken()`

```typescript
// FCM token registration in AuthContext
const {token} = useNotifications();

useEffect(() => {
    if (token && !isTokenSet && user) {
        updatePushToken(token).then(() => setIsTokenSet(true));
    }
}, [user, token]);
```

### **WebSocket Notifications**
Real-time updates are handled by the **[useOrderSocket]** hook:

- **Real-time Updates**: Listens for immediate order status changes
- **Auto-refresh**: Triggers data refetch when order events are received
- **Connection Management**: Automatically connects/disconnects WebSocket

```typescript
// WebSocket event handling
ws.on('notification', async res => {
    if (res.order) {
        refetch(); // Update order data in real-time
    }
});
```

---

## Event Subscription Examples

### **Order Subscriptions**
When users create delivery or booking orders via **[CreateOrderButton]** or **[SubmitBookingButton]**, they are automatically subscribed to:
- Order status changes
- Payment confirmations
- Delivery updates

### **Product Subscriptions**
When users add items to favorites, they can receive notifications about:
- Product availability
- Price changes
- Special offers

---

## Configuration

Events are configured in the OneEntry CMS dashboard where you can:
- Define trigger conditions
- Set notification content and timing
- Configure delivery methods (push, WebSocket, email)
- Manage user subscriptions

For more information about setting up events, see the [OneEntry Events Documentation][events-doc-link].

[readme-link]: ../README.md
[events-doc-link]: https://doc.oneentry.cloud/docs/category/events
[useNotifications]: ../hooks/useNotifications.ts
[useOrderSocket]: ../hooks/useOrderSocket.tsx
[AuthContext]: ../state/contexts/AuthContext.tsx
[CreateOrderButton]: ../components/content/delivery/create_order/CreateOrderButton.tsx
[SubmitBookingButton]: ../components/content/booking/SubmitBooking/SubmitBookingButton.tsx
