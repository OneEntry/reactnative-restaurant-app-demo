import React from 'react';
import {FlatList, TouchableOpacity, View} from 'react-native';
import {useGetNestedPagesQuery} from '@/api';
import CustomImage from '@/components/shared/CustomImage';
import {Paragraph} from '@/components/shared/Paragraph';
import {layoutWidth} from '@/constants/sizes';
import {useAppDispatch} from '@/state/hooks';
import {addFilter} from '@/state/reducers/catalogParamsSlice';
import {hideModal} from '@/components/shared/GlobalModalPortal';
import {getImageDownloadLink} from '@/utils/attrs';

type Props = {

}

const DeliveryCategoryCard = ({item}: {item: any}) => {
  const dispatch = useAppDispatch();

  const onPress = () => {
    dispatch(addFilter({filter: {
        attributeMarker: 'price',
        conditionMarker: 'exs',
        conditionValue: null,
        pageUrls: [item.pageUrl],
        isNested: false,
      }, category: 'catalog_page'}));
    hideModal();
  }
  return(
    <TouchableOpacity onPress={onPress} style={{height: (layoutWidth - 38) / 2, width: (layoutWidth - 38) / 2}} className={'rounded-full bg-mid items-center justify-center'}>
      <CustomImage width={(layoutWidth - 38) / 5} height={(layoutWidth - 38) / 5} source={getImageDownloadLink(item, 'menu_icon')} />
      <Paragraph className={'w-32 text-center'} size={16} weight={'500'} color={'black'}>{item?.localizeInfos?.title?.toUpperCase() || ''}</Paragraph>
    </TouchableOpacity>
  );
}

const DeliveryCategoriesContent: React.FC<Props> = ({}) => {
  // The legacy `delivery_categories` menu is empty on the backend, so we use the `menu` page's
  // child pages (soups, main-courses, ...) which carry both title and `menu_icon`.
  const {data} = useGetNestedPagesQuery({url: 'menu'});

  if (!data?.length) {
    return null;
  }

  const sorted = [...data].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

  return(
    <View className={'w-full'}>
      <FlatList
        scrollEnabled={false}
        numColumns={2}
        columnWrapperStyle={{gap: 38}}
        contentContainerStyle={{gap: 20}}
        showsVerticalScrollIndicator={false}
        data={sorted}
        renderItem={({item}) => <DeliveryCategoryCard item={item} />}
      />
    </View>
  );
};

export default DeliveryCategoriesContent;
