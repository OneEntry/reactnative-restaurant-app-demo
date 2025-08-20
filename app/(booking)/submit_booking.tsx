import React from 'react';
import {Screen} from '@/components/shared/Screen';
import {useGetProductsByPageUrlQuery} from '@/api';
import BookingSummary from '@/components/content/booking/SubmitBooking/BookingSummary';
import SelectPaymentMethod from '@/components/shared/SelectPaymentMethod';
import SubmitBookingButton from '@/components/content/booking/SubmitBooking/SubmitBookingButton';

type Props = {

}

const SubmitBooking: React.FC<Props> = ({}) => {
  const [paymentMethod, setPaymentMethod] = React.useState<string>('');
  const {data, isLoading} = useGetProductsByPageUrlQuery({pageUrl: 'services'});

  const booking = data?.find((item) => item.templateIdentifier === 'booking');

  return(
    <Screen className={'gap-5'} background isFull edges={['header', 'horizontal']}>
      <BookingSummary booking={booking} />
      <SelectPaymentMethod selectedOption={paymentMethod} onChange={setPaymentMethod} />
      <SubmitBookingButton productId={booking?.id} paymentMethod={paymentMethod} />
    </Screen>
  );
};

export default SubmitBooking;
