import React from 'react';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {useAuth} from '@/state/contexts/AuthContext';
import {Redirect} from 'expo-router';
import AppButton from '@/components/shared/AppButton';
import {addRedirectTo} from '@/state/reducers/systemContentSlice';

type Props = {
  login: string;
  password: string;
};

const SignInButton: React.FC<Props> = ({login, password}) => {
  const {sign_in_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );
  const dispatch = useAppDispatch();
  const redirectTo = useAppSelector(state => state.systemContentReducer.redirectTo);
  const {signIn, isLoading, user} = useAuth();
  // const {lastVisitedTab} = useHistoryContext();

  if (user) {
    return (
      <Redirect
        // @ts-ignore
        href={redirectTo || '/(delivery)/menu'}
        withAnchor
      />
    );
  }

  return (
    <AppButton
      title={sign_in_text?.toUpperCase()}
      isLoading={isLoading}
      onPress={() => {
        signIn({
          authData: [
            {
              marker: 'email',
              value: login as string,
            },
            {
              marker: 'password',
              value: password as string,
            },
          ],
        });
      }}
    />
  );
};

export default SignInButton;
