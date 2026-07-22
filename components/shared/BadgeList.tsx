import React, {useEffect} from 'react';
import {FlashList} from '@shopify/flash-list';
import Badge from '@/components/shared/Badge';
import {FlatList} from 'react-native';

export type BadgeListData = {
  title: string;
  value: number;
  selected?: boolean;
};

type Props = {
  data: BadgeListData[];
  disabled?: boolean;
  onSelectItem: (item: BadgeListData, index: number) => void;
  onDeselectItem?: (item: BadgeListData, index: number) => void;
  active?: number;
  setActive?: (index: number | undefined) => void;
};

const BadgeList: React.FC<Props> = ({
  data,
  onSelectItem,
  onDeselectItem,
  disabled,
  active,
  setActive,
}) => {

  const onPress = (item: BadgeListData, index: number) => {
    if (active === index) {
      setActive?.(undefined);
      onDeselectItem && onDeselectItem(item, index);
      return;
    }

    setActive?.(index);
    onSelectItem(item, index);
  };
  return (
    <FlatList
      data={data}
      horizontal
      contentContainerStyle={{gap: 10}}
      showsHorizontalScrollIndicator={false}
      renderItem={({item, index}) => (
        <Badge
          active={!disabled && active === index}
          onPress={() => onPress(item, index)}
          color={'white'}
          activeColor={'muted'}
          title={item.title}
        />
      )}
    />
  );
};

export default BadgeList;
