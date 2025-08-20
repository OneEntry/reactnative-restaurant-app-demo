import React, {memo, useEffect, useRef, useState} from 'react';
import {TextInput} from 'react-native';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {addFieldSignUp} from '@/state/reducers/SignUpFieldsSlice';
import CustomInput, {InputValue} from '@/components/shared/CustomInput';
import CustomImage from '@/components/shared/CustomImage';

type Props = {
  title?: string;
  validators?: Record<any, any>;
};

/**
 * A React component that generates a password input field with an additional confirmation field.
 * This component ensures both password fields match and validates the password according to the provided rules.
 *
 * @component SignUpPasswordInput
 * @param {Props} props - The properties passed to the component.
 * @param {Record<string, any>} props.validators - Validators for the password field.
 * @param {string} props.title - Main password input title.
 * @returns {React.ReactElement | null} A React element containing the password and repeat password input fields, or null if required data is missing.
 */
const SignUpPasswordInput: React.FC<Props> = ({
  title,
  validators,
}: Props): React.ReactElement | null => {
  const {password, repeat_password} = useAppSelector(
    state => state.signUpFieldsReducer.fields,
  );
  const [visible, setVisible] = useState<boolean>(false);
  const passwordInputRef = useRef<TextInput>(null);
  const dispatch = useAppDispatch();

  // Effect to initialize the password fields in Redux
  useEffect(() => {
    dispatch(
      addFieldSignUp({
        repeat_password: {
          value: '',
          valid: false,
        },
      }),
    );
  }, []);

  // Function to make sure password comparison always with fresh values
  useEffect(() => {
    if (repeat_password) {
      dispatch(
        addFieldSignUp({
          repeat_password: {
            value: repeat_password?.value || '',
            valid: (password?.value || undefined) === repeat_password?.value,
          },
        }),
      );
    }
  }, [password]);

  const onChangeText = (val: InputValue, marker: string) => {
    dispatch(addFieldSignUp({[marker]: val}));
  };

  const onReveal = () => {
    setVisible(!visible);
  };

  if (!password || !repeat_password) {
    return null;
  }

  return (
    <>
      <CustomInput
        ref={passwordInputRef}
        Icon={
          visible ? (
            <CustomImage
              width={20}
              height={20}
              source={require('../../../assets/icons/PasswordInvisible.svg')}
            />
          ) : (
            <CustomImage
              width={20}
              height={20}
              source={require('../../../assets/icons/PasswordVisible.svg')}
            />
          )
        }
        onPressIcon={onReveal}
        value={password}
        setValue={val => {
          onChangeText(val, 'password');
        }}
        validators={validators}
        secureTextEntry={!visible}
        title={title}
        type={'normal'}
        key={'pass'}
      />
      <CustomInput
        ref={passwordInputRef}
        Icon={
          visible ? (
            <CustomImage
              width={20}
              height={20}
              source={require('../../../assets/icons/PasswordInvisible.svg')}
            />
          ) : (
            <CustomImage
              width={20}
              height={20}
              source={require('../../../assets/icons/PasswordVisible.svg')}
            />
          )
        }
        onPressIcon={onReveal}
        value={repeat_password}
        setValue={val => {
          onChangeText(val, 'repeat_password');
        }}
        validators={{correctPasswordValidator: password.value}}
        secureTextEntry={!visible}
        title={'Repeat ' + title}
        type={'normal'}
        key={'repeat-pass'}
      />
    </>
  );
};

export default memo(SignUpPasswordInput);
