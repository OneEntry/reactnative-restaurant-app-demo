import React, {useEffect} from 'react';
import {OsmAutocomplete} from '@/components/shared/OsmAutocomplete';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {setAddress, setComment, setCustomField} from '@/state/reducers/orderSlice';
import {View} from 'react-native';
import CustomInput from '@/components/shared/CustomInput';
import {useAuth} from '@/state/contexts/AuthContext';

type Props = {};

const AddressForOrder: React.FC<Props> = ({}) => {
  const {apartment_number, floor, delivery_address} =useAppSelector(state => state.orderReducer);
  const dispatch = useAppDispatch();

  return (
    <>
      <OsmAutocomplete
        initialValue={delivery_address}
        onSelect={place => dispatch(setAddress(place.display_name))}
      />
    </>
  );
};

export default AddressForOrder;
