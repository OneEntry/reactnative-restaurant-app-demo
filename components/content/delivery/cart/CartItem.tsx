import React from 'react';
import {TouchableOpacity, View} from 'react-native';
import {IProductEntity} from 'oneentry/dist/products/productsInterfaces';
import CustomImage from '@/components/shared/CustomImage';
import {Paragraph} from '@/components/shared/Paragraph';
import {useAppDispatch} from '@/state/hooks';
import {
  addToCart,
  decreaseQuantity,
  removeFromCart,
} from '@/state/reducers/userStateSlice';
import {Counter} from '@/components/shared/Counter';
import Price from '@/components/shared/Price';

type Props = {
  product?: IProductEntity;
  initialCount?: number;
};

const CartItem: React.FC<Props> = ({product, initialCount}) => {
  const dispatch = useAppDispatch();

  const onTrash = () => {
    if (product) {
      dispatch(removeFromCart(product?.id));
    }
  };

  const onChangeCount = (value: number, operator: '+' | '-') => {
    if (!product) {
      return;
    }

    if (operator === '+') {
      dispatch(addToCart({id: product.id}));
    } else {
      if (value === 0) {
        dispatch(removeFromCart(product.id));
      } else {
        dispatch(decreaseQuantity(product.id));
      }
    }
  };

  if (!product?.attributeValues) {
    return;
  }

  return (
    <View className={'flex-row items-center gap-4 justify-between'}>
      <View>
        <CustomImage
          width={70}
          height={70}
          source={product?.attributeValues?.cover?.value?.downloadLink}
        />
      </View>
      <View className={'justify-between py-1 h-[70px] flex-1'}>
        <Paragraph size={14} weight={'400'} color={'white'}>
          {product?.attributeValues?.name?.value}
        </Paragraph>
        <View className={'flex-row items-center gap-3'}>
          <Paragraph size={14} weight={'400'} color={'primary'}>
            {product?.attributeValues?.weight?.value}g
          </Paragraph>
          <Price
            price={product?.price || 0}
            currency={product?.attributeValues?.currency?.value}
            size={20}
            weight={'500'}
            color={'white'}
          />
        </View>
      </View>
      <TouchableOpacity onPress={onTrash}>
        <CustomImage
          contentFit={'contain'}
          width={18}
          height={21}
          source={require('../../../../assets/icons/trash.svg')}
        />
      </TouchableOpacity>
      <View>
        <Counter count={initialCount || 1} onEdit={onChangeCount} />
      </View>
    </View>
  );
};

export default CartItem;
