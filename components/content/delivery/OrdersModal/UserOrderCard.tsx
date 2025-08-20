import React, {useEffect, useState} from 'react';
import {FlatList, TouchableOpacity, View} from 'react-native';
import {IOrderByMarkerEntity} from 'oneentry/dist/orders/ordersInterfaces';
import CustomImage from '@/components/shared/CustomImage';
import {Paragraph} from '@/components/shared/Paragraph';
import {Colors} from '@/constants/Colors';
import ProfileForm from '@/components/content/delivery/ProfileModal/ProfileForm';
import dayjs from 'dayjs';
import CheckoutProductCard from '@/components/content/delivery/checkout/CheckoutProductCard';
import {useLazyGetProductsByIdsQuery} from '@/api';
import {useAppSelector} from '@/state/hooks';

type Props = {
  order: IOrderByMarkerEntity;
  isBooking?: boolean;
};

const UserOrderCard: React.FC<Props> = ({order, isBooking}) => {
  const [visibleOrder, setVisibleOrder] = useState<boolean>(false);
  const [initialOpen, setInitialOpen] = useState<boolean>(false);
  const [getProducts, {data: products, isLoading}] =
    useLazyGetProductsByIdsQuery();
  const {total_amount_text, delivery_text, subtotal_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );

  const delivery = order?.products?.find(i => i.sku === 'DD01');

  useEffect(() => {
    if (!initialOpen && visibleOrder) {
      setInitialOpen(true);
      getProducts({
        ids: order.products.map(i => i.id),
      });
    }
  }, [visibleOrder]);

  return (
    <View>
      <TouchableOpacity
        onPress={() => setVisibleOrder(!visibleOrder)}
        className={
          'flex-row items-center bg-mid px-3 py-2 rounded-xs gap-2 mb-3'
        }>
        <Paragraph color={'dark'} size={14} weight={'500'}>
          № {order.id}
        </Paragraph>
        <Paragraph color={'dark'} size={14}>
          {dayjs(order.createdDate).format('DD.MM.YYYY')}
        </Paragraph>
        <Paragraph color={'dark'} size={14}>
          {order?.statusIdentifier}
        </Paragraph>

        <View className={'pl-2'}>
          <CustomImage
            style={{transform: [{rotate: !visibleOrder ? '0deg' : '180deg'}]}}
            width={12}
            height={12}
            color={Colors.primary}
            source={require('@/assets/icons/swoosh.svg')}
          />
        </View>
      </TouchableOpacity>
      {visibleOrder && (
        <View>
          <FlatList
            data={products}
            scrollEnabled={false}
            renderItem={({item, index}) => (
              <View className={'pb-4'}>
                <CheckoutProductCard
                  product={item}
                  initialCount={order?.products[index]?.quantity || 1}
                />
              </View>
            )}
          />
          <View className={'border-primary border-sm rounded-sm p-2 mb-4 gap-2'}>
            {isBooking ? (
              <Paragraph color={'primary'} weight={'500'}>
                {subtotal_text}: {order?.totalSum} {order?.currency}
              </Paragraph>
            ) : (
              <>
                <Paragraph color={'white'} weight={'500'}>
                  {subtotal_text}: {(Number(order?.totalSum) || 0) - (delivery?.price as number || 0)} {order?.currency}
                </Paragraph>
                <Paragraph color={'primary'} weight={'500'}>
                  {delivery_text}: {delivery?.price} {order?.currency}
                </Paragraph>
              </>
            )}
            <Paragraph color={'white'} weight={'500'}>
              {total_amount_text}: {order?.totalSum} {order?.currency}
            </Paragraph>
          </View>
        </View>
      )}
    </View>
  );
};

export default UserOrderCard;
