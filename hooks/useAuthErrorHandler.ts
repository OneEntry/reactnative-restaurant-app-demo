import {useEffect} from 'react';
import {router} from 'expo-router';
import {useAuth} from '@/state/contexts/AuthContext';

// Extracts a human-readable message from RTK's various error shapes.
const extractMessage = (error: any): string => {
  if (!error) return '';
  if (typeof error === 'string') return error;
  if (typeof error === 'object') {
    return String(
      (error as any).message ??
        (error as any).error ??
        (error as any).data?.message ??
        '',
    );
  }
  return String(error);
};

const isAuthExpired = (message: string): boolean => {
  const m = message.toLowerCase();
  return (
    m.includes('jwt expired') ||
    m.includes('unauthorized') ||
    m.includes('token expired') ||
    m.includes('invalid token')
  );
};

// Watches an RTK-query `error` and, when it looks like the server rejected our
// session (jwt expired / unauthorized), tears down the local session and sends
// the user to the sign-in screen. Prevents endless alerts and stops the client
// from hammering the API with a dead token.
const useAuthErrorHandler = (error: unknown) => {
  const {removeUser} = useAuth();

  useEffect(() => {
    if (!error) return;
    const message = extractMessage(error);
    if (!isAuthExpired(message)) return;
    removeUser();
    router.replace('/(auth)/sign_in' as any);
  }, [error, removeUser]);
};

export default useAuthErrorHandler;
