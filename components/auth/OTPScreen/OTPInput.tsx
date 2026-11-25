import React, {Dispatch, useEffect, useRef, useState} from 'react';
import {
  Alert,
  Keyboard,
  Pressable,
  TextInput,
  type TextInputInstance,
  TouchableOpacity,
  View,
} from 'react-native';
import {useAppSelector} from '@/state/hooks';
import {useGenerateOTPMutation} from '@/api';
import {Paragraph} from '@/components/shared/Paragraph';
import {useLocalSearchParams} from 'expo-router';

type Props = {
  value: string;
  setValue: Dispatch<string>;
};

const numbers = Array.from({length: 6}, (_, i) => i);
const CODE_LENGTH = numbers.length;

const OTPInput: React.FC<Props> = ({value, setValue}) => {
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const params = useLocalSearchParams();
  const ref = useRef<TextInputInstance>(null);
  const [generateOTP, {error, data}] = useGenerateOTPMutation();
  const {enter_otp_code, receive_otp_text, resend_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );

  const onResend = async () => {
    // Match the event to the current OTP flow so the backend picks the right
    // notification template. Backend event markers are configured in OneEntry
    // admin → Events: `reset_otp` (Change Password) for password reset and
    // `generate_otp` (Send Code) for registration/activation.
    const event = params.event === 'reset_otp' ? 'reset_otp' : 'generate_otp';
    await generateOTP({
      marker: (params.method as string) || 'email',
      identifier: (params.identifier as string) || '',
      event,
    });
  };

  useEffect(() => {
    if (!error) return;
    const anyErr = error as {message?: unknown; data?: {message?: unknown}};
    const msg = typeof anyErr?.message === 'string'
      ? anyErr.message
      : typeof anyErr?.data?.message === 'string'
        ? (anyErr.data.message as string)
        : 'Failed to send code';
    Alert.alert(msg);
  }, [error]);

  useEffect(() => {
    if (data) {
      setTimeLeft(60);
    }
  }, [data]);

  useEffect(() => {
    if (timeLeft === 0) return; // Stop the timer when it reaches 0

    const timerId = setInterval(() => {
      setTimeLeft(prevTime => prevTime - 1);
    }, 1000); // Decrease timeLeft by 1 every second

    return () => clearInterval(timerId);
  }, [timeLeft]);

  const handleOnPress = () => {
    setIsKeyboardOpen(true);
    ref?.current?.focus();
  };

  // Functionalities to close the keyboard when it is hidden
  useEffect(() => {
    Keyboard.addListener('keyboardDidHide', () => {
      setIsKeyboardOpen(false);
    });
  }, []);

  const digitComponent = ({i}: {i: number}) => {
    const isCurrentDigit = i === value.length;
    const isLastDigit = i === CODE_LENGTH - 1;
    const isCodeFull = value.length === CODE_LENGTH;

    const isFocused =
      isKeyboardOpen && (isCurrentDigit || (isLastDigit && isCodeFull));

    const style = `h-[60px] w-10 p-1 items-center justify-center border-sm border-light rounded-xxs ${
      isFocused && 'border-sm border-primary'
    }`;

    return (
      <Pressable onPress={handleOnPress} key={'Code' + i} className={style}>
        {value?.[i] && (
          <Paragraph size={20} weight={'500'} color={'white'}>
            {value[i]}
          </Paragraph>
        )}
      </Pressable>
    );
  };

  return (
    <View className={'justify-center pt-16 gap-4 px-2'}>
      <Paragraph size={20}>{enter_otp_code}</Paragraph>
      <View className={'flex-row justify-around '}>
        {/* Hidden TextInput to handle the keyboard with autocomplete */}
        <TextInput
          ref={ref}
          value={value}
          onChangeText={setValue}
          keyboardType="number-pad"
          returnKeyType="done"
          textContentType="oneTimeCode"
          autoComplete={'one-time-code'}
          maxLength={numbers?.length}
          className={'absolute h-0 w-0 opacity-0'}
        />
        {/* OTP Input */}
        {numbers.map((_, i) => digitComponent({i}))}
      </View>
      <View className={'flex-row justify-end gap-2'}>
        <Paragraph size={18}>{receive_otp_text}</Paragraph>
        <TouchableOpacity disabled={timeLeft > 0} onPress={onResend}>
          <Paragraph color={'primary'} weight={'600'} size={18}>
            {timeLeft > 0 ? timeLeft.toString() : resend_text}
          </Paragraph>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default OTPInput;
