import React from 'react';
import {FlatList, TouchableOpacity, View} from 'react-native';
import {useGetMenuQuery} from '@/api';
import {IMenusPages} from 'oneentry/dist/menus/menusInterfaces';
import CustomImage from '@/components/shared/CustomImage';
import {Paragraph} from '@/components/shared/Paragraph';
import {layoutWidth} from '@/constants/sizes';
import {useAppDispatch} from '@/state/hooks';
import {addFilter} from '@/state/reducers/catalogParamsSlice';
import {hideModal} from '@/components/shared/GlobalModalPortal';

type Props = {

}

const DeliveryCategoryCard = ({item}: {item: any}) => {
  const dispatch = useAppDispatch();

  const onPress = () => {
    dispatch(addFilter({filter: {
        attributeMarker: 'price',
        conditionMarker: 'exs',
        pageUrl: [item.pageUrl],
        isNested: false,
      }, category: 'catalog_page'}));
    hideModal();
  }
  return(
    <TouchableOpacity onPress={onPress} style={{height: (layoutWidth - 38) / 2, width: (layoutWidth - 38) / 2}} className={'rounded-full bg-mid items-center justify-center'}>
      <CustomImage width={(layoutWidth - 38) / 5} height={(layoutWidth - 38) / 5} source={item?.attributeValues?.icon?.value?.downloadLink} />
      <Paragraph className={'w-32 text-center'} size={16} weight={'500'} color={'black'}>{item?.localizeInfos?.title?.toUpperCase() || ''}</Paragraph>
    </TouchableOpacity>
  );
}

const DeliveryCategoriesContent: React.FC<Props> = ({}) => {
  const {data} = useGetMenuQuery({marker: 'delivery_categories'});

  if (!data?.pages?.length) {
    return null;
  }

  return(
    <View className={'w-full'}>
      <FlatList
        scrollEnabled={false}
        numColumns={2}
        columnWrapperStyle={{gap: 38}}
        contentContainerStyle={{gap: 20}}
        showsVerticalScrollIndicator={false}
        data={[...(data?.pages as IMenusPages[])]}
        renderItem={({item}) => <DeliveryCategoryCard item={item} />}
      />
    </View>
  );
};

export default DeliveryCategoriesContent;
