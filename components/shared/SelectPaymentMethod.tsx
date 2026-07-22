import React from 'react';
import {ActivityIndicator, TouchableOpacity, View} from 'react-native';
import CustomImage from '@/components/shared/CustomImage';
import {Paragraph} from '@/components/shared/Paragraph';
import {useGetAccountsQuery} from '@/api';
import {useAppSelector} from '@/state/hooks';
import {Colors} from '@/constants/Colors';

type Props = {
  selectedOption: string;
  onChange: (option: string) => void;
};

const SelectPaymentMethod: React.FC<Props> = ({onChange, selectedOption}) => {
  const {select_payment_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );
  const {data, isLoading, error, refetch} = useGetAccountsQuery({});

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
      {isLoading ? (
        <ActivityIndicator size={'small'} color={Colors.primary} />
      ) : error ? (
        <TouchableOpacity onPress={() => refetch()}>
          <Paragraph size={14} color={'red'}>
            Couldn't load payment methods. Tap to retry.
          </Paragraph>
        </TouchableOpacity>
      ) : !data?.length ? (
        <Paragraph size={14} color={'light'}>
          No payment methods available. Contact support.
        </Paragraph>
      ) : (
        <View className={'items-start gap-3 mb-2'}>
          {data.map(method => (
            <TouchableOpacity
              key={method.identifier}
              onPress={() => onChange(method.identifier)}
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
      )}
    </View>
  );
};

export default SelectPaymentMethod;
