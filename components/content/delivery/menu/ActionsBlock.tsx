import React, {useMemo} from 'react';
import {FlatList, View} from 'react-native';
import {Paragraph} from '@/components/shared/Paragraph';
import {useGetBlockByMarkerQuery} from '@/api';
import BlogCard from '@/components/content/delivery/menu/BlogCard';

type Props = {
  marker: string;
}

const ActionsBlock: React.FC<Props> = ({marker}) => {
  const {data, isLoading, error} = useGetBlockByMarkerQuery({
    marker: marker,
  });

  const filteredPages = useMemo(() => {
    return data?.attributeValues?.blog_pages?.value?.filter((page: any) => page?.parentId);
  }, [data]);
  return(
    <View
      style={{backgroundColor: 'transparent'}}
      className={'gap-5 pb-5 pt-[23px] px-layout flex-1'}>
      <Paragraph color={'primary'} weight={'500'} size={18}>
        {data?.attributeValues?.title?.value}
      </Paragraph>
      <FlatList
        data={filteredPages}
        pagingEnabled
        decelerationRate="fast" // быстрая остановка
        renderItem={({item}) => <BlogCard id={item?.id} />}
        ListHeaderComponent={() => null}
        ListFooterComponent={() => null}
        horizontal
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );
};

export default ActionsBlock;
