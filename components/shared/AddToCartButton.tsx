import React, {memo} from 'react';
import CustomImage from '@/components/shared/CustomImage';
import {Paragraph} from '@/components/shared/Paragraph';
import AppButton from '@/components/shared/AppButton';
import {addToCart} from '@/state/reducers/userStateSlice';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {IProductsEntity} from 'oneentry/dist/products/productsInterfaces';
import {getStringAttr} from '@/utils/attrs';

type Props = {
  product: IProductsEntity;
};

const AddToCartButton: React.FC<Props> = ({product}) => {
  const dispatch = useAppDispatch();

  const count = useAppSelector(
    state =>
      state.userStateReducer.cart.find(item => item.id === product.id)
        ?.quantity,
  );

  const onCartPress = () => {
    if (product.id) {
      dispatch(addToCart({id: product.id}));
    }
  };
  return (
    <AppButton
      onPress={onCartPress}
      LeftLogo={
        <CustomImage
          width={19}
          height={19}
          source={require('../../assets/icons/cart.svg')}
        />
      }
      type={'sm'}
      isInline
      color={'light'}>
      {getStringAttr(product, 'currency')} {product?.price}{' '}
      <Paragraph color={'primary'}>{count && ` x${count}`}</Paragraph>
    </AppButton>
  );
};

export default memo(AddToCartButton);
