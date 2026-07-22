import React from 'react';
import {View} from 'react-native';
import {Paragraph} from '@/components/shared/Paragraph';
import {useAppSelector} from '@/state/hooks';
import Price from '@/components/shared/Price';
import {getStringAttr} from '@/utils/attrs';

type Props = {};

const CartSummary: React.FC<Props> = ({}) => {
  const {subtotal_text, delivery_text, total_amount_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );
  const delivery = useAppSelector(state => state.systemContentReducer.systemProducts?.delivery);
  const {cartTotal} = useAppSelector(state => state.userStateReducer);

  return (
    <View className={'border-sm border-primary rounded-sm px-4 py-3 gap-1'}>
      <Paragraph size={14} weight={'400'} color={'white'}>
        {subtotal_text}: $ {cartTotal}
      </Paragraph>
      <Paragraph size={14} weight={'400'} color={'primary'}>
        {delivery_text}: <Price color={'primary'} price={delivery?.price || 0} currency={getStringAttr(delivery, 'currency')} />
      </Paragraph>
      <Paragraph size={14} weight={'400'} color={'white'}>
        {total_amount_text}: $ {(cartTotal || 0) + (delivery?.price || 0)}
      </Paragraph>
    </View>
  );
};

export default CartSummary;
