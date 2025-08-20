import React from 'react';
import {Screen} from '@/components/shared/Screen';
import BookingForm from '@/components/content/booking/CreateBooking/BookingForm';
type Props = {

}

const CreateBooking: React.FC<Props> = ({}) => {
  return(
    <Screen background isFull edges={['header', 'horizontal']}>
      <BookingForm />
    </Screen>
  );
};

export default CreateBooking;
