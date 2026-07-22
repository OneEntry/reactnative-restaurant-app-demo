import React, {useEffect} from 'react';
import {Alert} from 'react-native';
import {useAppSelector} from '@/state/hooks';
import {useAuth} from '@/state/contexts/AuthContext';
import {router} from 'expo-router';
import AppButton from '@/components/shared/AppButton';

type Props = {
  login: string;
  password: string;
};

const extractMessage = (err: unknown): string => {
  if (!err) return 'Login failed';
  if (typeof err === 'string') return err;
  const anyErr = err as {message?: unknown; data?: {message?: unknown}; error?: unknown};
  if (typeof anyErr.message === 'string') return anyErr.message;
  if (typeof anyErr.data?.message === 'string') return anyErr.data.message as string;
  if (typeof anyErr.error === 'string') return anyErr.error;
  return 'Login failed';
};

const SignInButton: React.FC<Props> = ({login, password}) => {
  const {sign_in_text} = useAppSelector(state => state.systemContentReducer.content);
  const redirectTo = useAppSelector(state => state.systemContentReducer.redirectTo);
  const {signIn, signInLoading, user} = useAuth();

  // Once the AuthContext confirms /me, leave the (auth) stack cleanly.
  // `router.replace` from inside a group to a sibling group ends up mounting
  // the destination without its parent screens, which the target layout
  // renders as a black screen. `dismissAll()` collapses the (auth) modal
  // stack first, then `navigate()` pushes into the destination group with
  // its proper parent hierarchy.
  useEffect(() => {
    if (!user) return;
    const target = (redirectTo as any) || '/(delivery)/menu';
    try {
      // dismissAll is a no-op if we're not in a nested stack.
      (router as any).dismissAll?.();
    } catch {}
    router.navigate(target);
  }, [user, redirectTo]);

  const onPress = async () => {
    const email = login?.trim();
    if (!email || !password) {
      Alert.alert('Sign in', 'Please enter your email and password.');
      return;
    }
    try {
      await signIn({
        authData: [
          {marker: 'email', value: email},
          {marker: 'password', value: password},
        ],
      });
      // The effect above owns the redirect. `signIn` resolves after /me is
      // fetched, so `user` flips truthy on the next render and the effect
      // fires exactly once.
    } catch (e) {
      const msg = extractMessage(e);
      // If the account still needs activation, AuthContext already routed to
      // the OTP screen — suppress the redundant error alert.
      if (!msg.toLowerCase().includes('not activated')) {
        Alert.alert('Sign in failed', msg);
      }
    }
  };

  return (
    <AppButton
      title={sign_in_text?.toUpperCase()}
      isLoading={signInLoading}
      onPress={onPress}
    />
  );
};

export default SignInButton;
