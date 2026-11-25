import React, {Dispatch, useRef, useState} from 'react';
import {Keyboard, Pressable, TextInput, type TextInputInstance, View} from 'react-native';
import CustomInput, {InputValue} from '@/components/shared/CustomInput';
import {Paragraph} from '@/components/shared/Paragraph';
import {useAppSelector} from '@/state/hooks';
import CustomImage from '@/components/shared/CustomImage';

type Props = {
  login: string;
  setLogin: Dispatch<string>;
  pass: string;
  setPass: Dispatch<string>;
};

const SignInForm: React.FC<Props> = ({login, setLogin, setPass, pass}) => {
  const {sign_in_title} = useAppSelector(
    state => state.systemContentReducer.content,
  );
  const [visible, setVisible] = useState<boolean>(false);
  const passwordInputRef = useRef<TextInputInstance>(null);

  const {password_input_title_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );

  const onReveal = () => {
    setVisible(!visible);
  };

  const onChangePassword = (val: string) => {
    setPass(val);
  };

  return (
    <Pressable onPress={() => Keyboard.dismiss()} className={'gap-y-5'}>
      <View className={'my-10'}>
        <Paragraph size={16} color={'white'} weight={'400'}>
          {sign_in_title}
        </Paragraph>
      </View>
      <CustomInput
        title={'E-mail'}
        keyboardType={'email-address'}
        autoCapitalize={'none'}
        value={login}
        onChangeText={setLogin}
        onSubmitEditing={() => passwordInputRef?.current?.focus()}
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
        value={pass}
        onChangeText={onChangePassword}
        secureTextEntry={!visible}
        title={password_input_title_text}
        type={'normal'}
        key={'pass'}
      />
    </Pressable>
  );
};

export default SignInForm;
