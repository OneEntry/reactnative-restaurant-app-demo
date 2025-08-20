import React, {useEffect} from 'react';
import {TouchableOpacity, View} from 'react-native';
import CustomImage from '@/components/shared/CustomImage';
import {Paragraph} from '@/components/shared/Paragraph';
import {useGetAccountsQuery} from '@/api';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {setPaymentMethod} from '@/state/reducers/orderSlice';

type Props = {
  selectedOption: string;
  onChange: (option: string) => void;
};

const SelectPaymentMethod: React.FC<Props> = ({onChange, selectedOption}) => {
  const {select_payment_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );
  const {
    data,
    isLoading: isLoadingAllAccounts,
    error,
  } = useGetAccountsQuery({});

  const handleSelectOption = (option: string) => {
    onChange(option);
  };

  if (isLoadingAllAccounts) {
    return null;
  }
  if (error) return null;

  return (
    <View className={'gap-1'}>
      <View className={'flex-row items-center gap-2 mb-2'}>
        <CustomImage
          width={20}
          height={20}
          source={require('../../assets/icons/payment.svg')}
        />
        <Paragraph color={'white'} size={16} weight={'500'}>
          {select_payment_text}
        </Paragraph>
      </View>
      <View className={'items-start gap-3 mb-2'}>
        {data?.map(method => (
          <TouchableOpacity
            key={method.identifier}
            onPress={() => handleSelectOption(method.identifier)}
            className={'flex-row items-center gap-2'}>
            <View
              className={`w-4 h-4 rounded-full ${selectedOption === method.identifier ? 'bg-primary' : 'border-white bg-transparent border-sm'}`}
            />
            <Paragraph color={'white'} size={16} weight={'400'}>
              {method?.localizeInfos?.title}
            </Paragraph>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default SelectPaymentMethod;
