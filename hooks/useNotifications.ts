import * as Notifications from 'expo-notifications';
import {useEffect, useRef, useState} from 'react';
import {Platform} from 'react-native';
import {SchedulableTriggerInputTypes} from 'expo-notifications';
import {registerForPushNotificationsAsync} from '@/utils/registerForPushNotifications';

/**
 * A custom hook for managing push notifications in the application.
 *
 * @returns {{ token: string }} FCM push token used for sending notifications.
 */
const useNotifications = (): {token: string} => {
  const [expoPushToken, setExpoPushToken] = useState('');
  // Simple throttle so foreground notifications don't fire more than once per 5s.
  const shouldScheduleRef = useRef<boolean>(true);

  const notificationListener = useRef<Notifications.EventSubscription | null>(null);
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  // Register once on mount. Re-registering on every state change would ask the OS
  // for a fresh token and re-invoke the FCM upload effect in AuthContext.
  useEffect(() => {
    registerForPushNotificationsAsync().then(token => {
      if (token) setExpoPushToken(token);
    });
    if (Platform.OS === 'android') {
      Notifications.getNotificationChannelsAsync().then();
    }
  }, []);

  // Attach listeners once on mount too — otherwise the throttle inside would
  // detach/reattach as state toggles.
  useEffect(() => {
    notificationListener.current = Notifications.addNotificationReceivedListener(async notification => {
      if (!shouldScheduleRef.current) return;
      shouldScheduleRef.current = false;
      await Notifications.scheduleNotificationAsync({
        content: {
          title: notification.request.content.title,
          body: notification.request.content.body,
        },
        trigger: {
          type: SchedulableTriggerInputTypes.TIME_INTERVAL,
          repeats: false,
          seconds: 1,
        },
      });
      setTimeout(() => {
        shouldScheduleRef.current = true;
      }, 5000);
    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener(() => {});

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);

  return {token: expoPushToken};
};

export default useNotifications;
