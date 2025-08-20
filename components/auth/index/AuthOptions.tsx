import React from 'react';
import {View} from 'react-native';
import AppButton from '@/components/shared/AppButton';
import {useGetAuthProvidersQuery} from '@/api';
import {useAppSelector} from '@/state/hooks';
import CustomImage from '@/components/shared/CustomImage';
import {router} from 'expo-router';

type Props = {
  mode: 'sign_in' | 'sign_up' | undefined;
  setMode: (mode: 'sign_in' | 'sign_up' | undefined) => void;
};

const LogInOptions: React.FC<Props> = ({mode, setMode}) => {
  const {data, error, isLoading} = useGetAuthProvidersQuery({});
  const {sign_in_text, sign_up_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );

  if (isLoading) {
    return <></>;
  }

  if (error) throw new Error(error?.toString());

  if (!mode) {
    return (
      <View className={'gap-5 flex-1'}>
        <AppButton
          onPress={() => setMode('sign_in')}
          title={sign_in_text?.toUpperCase()}
        />
        <AppButton
          color={'muted'}
          onPress={() => setMode('sign_up')}
          title={sign_up_text?.toUpperCase()}
        />
      </View>
    );
  }

  return (
    <View className={'gap-5 flex-1'}>
      {mode === 'sign_up' &&
        data?.map((method, index) => (
          <AppButton
            LeftLogo={
              <CustomImage
                contentFit={'contain'}
                width={24}
                height={24}
                source={require('../../../assets/icons/mail.svg')}
              />
            }
            key={method?.identifier + index}
            onPress={() => router.navigate('/(auth)/sign_up')}
            title={sign_up_text + ' with ' + method?.localizeInfos?.title}
          />
        ))}

      {mode === 'sign_in' &&
        data?.map((method, index) => (
          <AppButton
            LeftLogo={
              <CustomImage
                contentFit={'contain'}
                width={24}
                height={24}
                source={require('../../../assets/icons/mail.svg')}
              />
            }
            key={method?.identifier + index}
            onPress={() => router.navigate('/(auth)/sign_in')}
            title={sign_in_text + ' with ' + method?.localizeInfos?.title}
          />
        ))}
    </View>
  );
};

export default LogInOptions;
