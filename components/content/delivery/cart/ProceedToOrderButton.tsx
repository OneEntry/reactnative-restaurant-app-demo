import React from 'react';
import AppButton from '@/components/shared/AppButton';
import {useAppSelector} from '@/state/hooks';
import {Href, router} from 'expo-router';
import {View} from 'react-native';

type Props = {
  navigateTo?: Href;
};

const ProceedToOrderButton: React.FC<Props> = ({navigateTo}) => {
  const cart = useAppSelector(state => state.userStateReducer.cart);
  const {apply_text, empty_cart_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );

  return (
    <View className={'mt-5 pb-24'}>
      <AppButton
        disabled={!cart?.length}
        title={cart?.length ? apply_text : empty_cart_text}
        onPress={() => router.navigate(navigateTo || '/(delivery)/checkout')}
      />
    </View>
  );
};

export default ProceedToOrderButton;
