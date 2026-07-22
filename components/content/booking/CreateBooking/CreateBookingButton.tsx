import React from 'react';
import AppButton from '@/components/shared/AppButton';
import {View} from 'react-native';
import {useAppSelector} from '@/state/hooks';

type Props = {
  disabled: boolean;
  isLoading: boolean;
  onConfirmBooking: () => void;
}

const CreateBookingButton: React.FC<Props> = ({disabled, isLoading, onConfirmBooking}) => {
  const {apply_text, empty_cart_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );

  return(
    <View>
      <AppButton
        isLoading={isLoading}
        className={'mt-1'}
        disabled={disabled}
        title={apply_text}
        onPress={onConfirmBooking}
      />
    </View>
  );
};

export default CreateBookingButton;
