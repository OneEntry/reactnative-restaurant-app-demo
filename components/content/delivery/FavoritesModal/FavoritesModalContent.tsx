import React from 'react';
import {FlatList, TouchableOpacity, View} from 'react-native';
import {Paragraph} from '@/components/shared/Paragraph';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {useGetProductsByIdsQuery} from '@/api';
import {IProductEntity} from 'oneentry/dist/products/productsInterfaces';
import CustomImage from '@/components/shared/CustomImage';
import {Colors} from '@/constants/Colors';
import {addToCart, removeFromCart, toggleFavorite} from '@/state/reducers/userStateSlice';

type Props = {

}

const FavoritesItem = ({item}: {item: IProductEntity}) => {
  const dispatch = useAppDispatch();
  const onCart = () => {
    dispatch(addToCart({id: item.id}));
  }

  const onTrash = () => {
    dispatch(toggleFavorite(item.id));
  }

  return (
    <View className={'flex-row items-center rounded-xs border-sm border-light p-2 gap-2'}>
      <CustomImage width={120} height={130} source={item?.attributeValues?.cover?.value?.downloadLink} />
      <View className={'flex-1 w-full'}>
        <Paragraph size={16} color={'white'} weight={'400'}>{item?.localizeInfos?.title}</Paragraph>
      </View>
      <View className={'justify-between h-full py-2'}>
        <TouchableOpacity onPress={onCart}>
          <CustomImage width={20} height={20} source={require('@/assets/icons/cart.svg')} color={Colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity onPress={onTrash}>
          <CustomImage width={20} height={20} source={require('@/assets/icons/trash.svg')} color={'white'} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const FavoritesModalContent: React.FC<Props> = ({}) => {
  const favorites = useAppSelector(state => state.userStateReducer.favorites)
  const {data, isLoading} = useGetProductsByIdsQuery({
    ids: favorites,
  });

  return(
    <View className={'gap-5'}>
      <View className={'items-center'}>
        <Paragraph color={'white'} size={20} weight={'500'}>
          Favorites
        </Paragraph>
      </View>

      {favorites.length && (
        <FlatList scrollEnabled={false} data={data} renderItem={({item}) => (<FavoritesItem item={item} />)} />
      )}

    </View>
  );
};

export default FavoritesModalContent;
