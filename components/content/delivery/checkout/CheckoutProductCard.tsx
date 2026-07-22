import React from 'react';
import {View} from 'react-native';
import {IProductsEntity} from 'oneentry/dist/products/productsInterfaces';
import CustomImage from '@/components/shared/CustomImage';
import {Paragraph} from '@/components/shared/Paragraph';
import Price from '@/components/shared/Price';
import {getImageDownloadLink, getNumberAttr, getStringAttr} from '@/utils/attrs';

type Props = {
  product?: IProductsEntity;
  initialCount?: number;
};

const CheckoutProductCard: React.FC<Props> = ({product, initialCount}) => {
  // `weight` is an `integer` attribute on the product entity — using getStringAttr returned "".
  const weight = getNumberAttr(product, 'weight');
  return (
    <View className={'flex-row items-center gap-4 justify-between'}>
      <View>
        <CustomImage
          width={70}
          height={70}
          source={getImageDownloadLink(product, 'images')}
        />
      </View>
      <View className={'justify-between py-1 h-[70px] flex-1'}>
        <Paragraph size={14} weight={'400'} color={'white'}>
          {getStringAttr(product, 'dish_name')}
        </Paragraph>
        <View className={'flex-row items-center gap-3'}>
          {weight !== undefined && (
            <Paragraph size={14} weight={'400'} color={'primary'}>
              {weight}g
            </Paragraph>
          )}
          <Price
            price={product?.price || 0}
            currency={getStringAttr(product, 'currency')}
            size={20}
            weight={'500'}
            color={'white'}
          />
        </View>
      </View>

      <View
        className={
          'border-white border-sm rounded-sm h-[45px] w-[35px] justify-center items-center'
        }>
        <Paragraph
          className={'text-center'}
          size={14}
          weight={'400'}
          color={'primary'}>
          x{initialCount}
        </Paragraph>
      </View>
    </View>
  );
};

export default CheckoutProductCard;
