import React from 'react';
import {Screen} from '@/components/shared/Screen';
import CreateUserForm from '@/components/auth/sign_up/CreateUserForm';

type Props = {};

const SignUp: React.FC<Props> = ({}) => {
  return (
    <Screen background isFull edges={['header', 'horizontal']}>
      <CreateUserForm />
    </Screen>
  );
};

export default SignUp;
