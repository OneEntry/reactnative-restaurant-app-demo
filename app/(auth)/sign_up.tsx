import React from 'react';
import {Screen} from '@/components/shared/Screen';
import CreateUserForm from '@/components/auth/sign_up/CreateUserForm';
import SignUpButton from '@/components/auth/sign_up/SignUpButton';

type Props = {};

const SignUp: React.FC<Props> = ({}) => {
  return (
    <Screen background isFull edges={['header', 'horizontal']}>
      <CreateUserForm />
    </Screen>
  );
};

export default SignUp;
