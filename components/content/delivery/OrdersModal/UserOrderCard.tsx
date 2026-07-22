import React, {useEffect, useState} from 'react';
import {TouchableOpacity, View} from 'react-native';
import {IOrderByMarkerEntity} from 'oneentry/dist/orders/ordersInterfaces';
import CustomImage from '@/components/shared/CustomImage';
import {Paragraph} from '@/components/shared/Paragraph';
import {Colors} from '@/constants/Colors';
import dayjs from 'dayjs';
import CheckoutProductCard from '@/components/content/delivery/checkout/CheckoutProductCard';
import {useLazyGetProductsByIdsQuery} from '@/api';
import {useAppSelector} from '@/state/hooks';
import {IProductsEntity} from 'oneentry/dist/products/productsInterfaces';

type Props = {
  order: IOrderByMarkerEntity;
  isBooking?: boolean;
};

// The order response comes either through the SDK (which unwraps the
// `en_US` locale key) or through our raw-fetch fallback (which does not).
// Handle both shapes.
const getStatusTitle = (order: IOrderByMarkerEntity | undefined): string => {
  const info = (order as any)?.statusLocalizeInfos;
  if (!info) return (order as any)?.statusIdentifier ?? '';
  if (typeof info?.title === 'string') return info.title;
  if (typeof info?.en_US?.title === 'string') return info.en_US.title;
  return (order as any)?.statusIdentifier ?? '';
};

// Booking form stores the chosen restaurant page id under formData marker
// `restaurant` as `type: 'entity'`, i.e. `value: [<id>]`.
const getBookingRestaurantId = (order: IOrderByMarkerEntity | undefined): number | undefined => {
  const field = (order as any)?.formData?.find?.((f: any) => f?.marker === 'restaurant');
  const v = field?.value;
  if (Array.isArray(v) && typeof v[0] === 'number') return v[0];
  if (typeof v === 'number') return v;
  return undefined;
};

const UserOrderCard: React.FC<Props> = ({order, isBooking}) => {
  const [visibleOrder, setVisibleOrder] = useState<boolean>(false);
  const [initialOpen, setInitialOpen] = useState<boolean>(false);
  const [getProducts, {data: products, isLoading}] =
    useLazyGetProductsByIdsQuery();
  const {total_amount_text, delivery_text, subtotal_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );

  const restaurantId = isBooking ? getBookingRestaurantId(order) : undefined;
  const restaurant = useAppSelector(state =>
    restaurantId != null
      ? state.restaurantsReducer.restaurants.find(r => r.id === restaurantId)
      : undefined,
  );
  const restaurantPhoto = (() => {
    const photos = (restaurant as any)?.attributeValues?.photos?.value;
    if (Array.isArray(photos) && photos[0]?.downloadLink) return photos[0].downloadLink as string;
    return undefined;
  })();
  const restaurantTitle = (restaurant as any)?.localizeInfos?.title;
  const statusTitle = getStatusTitle(order);

  // Delivery is stored as a regular product line with sku `D001` (the services
  // page product `templateIdentifier === 'delivery'`). Old orders that were
  // created before the delivery product was added have no such line — in that
  // case we render just subtotal/total without the delivery row.
  const delivery = order?.products?.find(i => i.sku === 'D001');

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
        {isBooking && restaurantPhoto ? (
          <CustomImage
            width={36}
            height={36}
            rounded
            source={restaurantPhoto}
          />
        ) : null}
        <View className={'flex-1 flex-row items-center gap-2 flex-wrap'}>
          <Paragraph color={'dark'} size={14} weight={'500'}>
            № {order.id}
          </Paragraph>
          <Paragraph color={'dark'} size={14}>
            {dayjs(order.createdDate).format('DD.MM.YYYY')}
          </Paragraph>
          {isBooking && restaurantTitle ? (
            <Paragraph color={'dark'} size={14}>
              {restaurantTitle}
            </Paragraph>
          ) : null}
          {statusTitle ? (
            <Paragraph color={'dark'} size={14}>
              {statusTitle}
            </Paragraph>
          ) : null}
        </View>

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
          {/* Render products inline — nested FlatList inside the parent list
              triggered a VirtualizedLists-in-ScrollView warning. */}
          {(order?.products ?? []).map((item, idx) => {
            const fresh = (products as IProductsEntity[] | undefined)?.find(p => p?.id === item?.id);
            if (!fresh) {
              return (
                <View key={`${item?.id ?? idx}`} className={'pb-4 opacity-60'}>
                  <Paragraph size={14} color={'light'}>
                    {(item as {title?: string})?.title ?? 'Product no longer available'} × {item?.quantity ?? 1}
                  </Paragraph>
                </View>
              );
            }
            return (
              <View key={`${item?.id ?? idx}`} className={'pb-4'}>
                <CheckoutProductCard product={fresh} initialCount={item?.quantity || 1} />
              </View>
            );
          })}
          <View className={'border-primary border-sm rounded-sm p-2 mb-4 gap-2'}>
            {isBooking ? (
              <Paragraph color={'primary'} weight={'500'}>
                {subtotal_text}: {order?.totalSum} {order?.currency}
              </Paragraph>
            ) : (
              <>
                <Paragraph color={'white'} weight={'500'}>
                  {subtotal_text}: {(Number(order?.totalSum) || 0) - (Number(delivery?.price) || 0)} {order?.currency}
                </Paragraph>
                {delivery ? (
                  <Paragraph color={'primary'} weight={'500'}>
                    {delivery_text}: {delivery.price} {order?.currency}
                  </Paragraph>
                ) : null}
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
