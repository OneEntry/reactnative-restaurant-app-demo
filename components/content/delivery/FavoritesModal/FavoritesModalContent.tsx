import React, {useCallback, useEffect, useState} from 'react';
import {ActivityIndicator, TouchableOpacity, View} from 'react-native';
import {Paragraph} from '@/components/shared/Paragraph';
import {useAppDispatch} from '@/state/hooks';
import {api} from '@/api/api';
import {IProductsEntity} from 'oneentry/dist/products/productsInterfaces';
import CustomImage from '@/components/shared/CustomImage';
import {Colors} from '@/constants/Colors';
import {addToCart, toggleFavorite} from '@/state/reducers/userStateSlice';
import {getImageDownloadLink} from '@/utils/attrs';
import {isError} from '@/api/utils/isError';

const ITEM_IMAGE_HEIGHT = 130;
const ICON_HIT_SLOP = {top: 12, bottom: 12, left: 12, right: 12};

const FavoritesItem = ({item, onRemove}: {item: IProductsEntity; onRemove: (id: number) => void}) => {
  const dispatch = useAppDispatch();

  const onCart = () => {
    dispatch(addToCart({id: item.id}));
  };

  return (
    <View
      className={'flex-row items-center rounded-xs border-sm border-light p-2 gap-2'}
      style={{minHeight: ITEM_IMAGE_HEIGHT + 16}}>
      <CustomImage width={120} height={ITEM_IMAGE_HEIGHT} source={getImageDownloadLink(item, 'images')} />
      <View className={'flex-1'}>
        <Paragraph size={16} color={'white'} weight={'400'}>
          {item?.localizeInfos?.title}
        </Paragraph>
      </View>
      <View
        className={'justify-between py-2'}
        style={{height: ITEM_IMAGE_HEIGHT}}>
        <TouchableOpacity onPress={onCart} hitSlop={ICON_HIT_SLOP}>
          <CustomImage width={20} height={20} source={require('@/assets/icons/cart.svg')} color={Colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onRemove(item.id)} hitSlop={ICON_HIT_SLOP}>
          <CustomImage width={20} height={20} source={require('@/assets/icons/trash.svg')} color={'white'} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const FavoritesModalContent: React.FC = () => {
  const dispatch = useAppDispatch();
  const [products, setProducts] = useState<IProductsEntity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const wl: any = await api.Users.getWishlist();
      if (isError(wl) || !Array.isArray(wl?.items) || wl.items.length === 0) {
        setProducts([]);
        return;
      }
      const ids: number[] = wl.items
        .map((it: any) => Number(it.productId))
        .filter((n: number) => Number.isFinite(n));
      if (!ids.length) {
        setProducts([]);
        return;
      }
      const res = await api.Products.getProductsByIds(ids.join(','));
      if (isError(res) || !Array.isArray(res)) {
        setProducts([]);
        return;
      }
      setProducts(res as IProductsEntity[]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleRemove = useCallback(
    (productId: number) => {
      // Optimistic UI: drop the card immediately, dispatch to Redux, and let
      // useSyncUserState send the diff-based removeWishlistItem to the server.
      // (Sending it here too would race with the sync hook — double DELETE.)
      setProducts(prev => prev.filter(p => p.id !== productId));
      dispatch(toggleFavorite(productId));
    },
    [dispatch],
  );

  return (
    <View className={'gap-5'}>
      <View className={'items-center'}>
        <Paragraph color={'white'} size={20} weight={'500'}>
          Favorites
        </Paragraph>
      </View>

      {isLoading && (
        <View className={'items-center py-8'}>
          <ActivityIndicator size={'small'} color={Colors.primary} />
        </View>
      )}

      {!isLoading && products.length === 0 && (
        <View className={'items-center py-8'}>
          <Paragraph color={'white'} size={14}>
            Your favorites list is empty
          </Paragraph>
        </View>
      )}

      <View style={{gap: 8}}>
        {products.map((item, index) => (
          <FavoritesItem key={String(item?.id ?? index)} item={item} onRemove={handleRemove} />
        ))}
      </View>
    </View>
  );
};

export default FavoritesModalContent;
