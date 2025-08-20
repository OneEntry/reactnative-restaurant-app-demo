import React, {useEffect} from 'react';
import {useGetPageQuery} from '@/api';
import BlockOfProducts from '@/components/shared/BlockOfProducts';
import {Colors} from '@/constants/Colors';
import {ScrollView, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import ActionsBlock from '@/components/content/delivery/menu/ActionsBlock';

type Props = {

}

const BlocksCatalog: React.FC<Props> = ({}) => {
  const {data, isLoading} = useGetPageQuery({pageUrl: 'menu'});
  const {bottom} = useSafeAreaInsets();

  if (isLoading) {
    return <View className={'w-full flex-1 animate-pulse bg-light'} />
  }

  return (
    <ScrollView>
      {data?.blocks?.map((item: string, index: number) => {
        if (item === 'actions_block') {
          return (
            <ActionsBlock
              key={index}
              marker={item}
            />
          );
        }
        return <BlockOfProducts
          key={index}
          marker={item}
          background={index % 2 !== 0 ? Colors.muted : undefined}
        />
      })}
      <View style={{paddingVertical: bottom}} />
    </ScrollView>
  );
};

export default BlocksCatalog;
