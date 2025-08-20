import React from 'react';
import {View} from 'react-native';
import Badge from '@/components/shared/Badge';
import {BadgeListData} from '@/components/shared/BadgeList';

type Props = {
  data: BadgeListData[];
  onSelectItem: (item: BadgeListData, index: number) => void;
  onDeselectItem?: (item: BadgeListData, index: number) => void;
}

const MultiBadgeList: React.FC<Props> = ({data, onDeselectItem, onSelectItem}) => {

  const onPress = (item: BadgeListData, index: number) => {
    if (item.selected) {
      onDeselectItem && onDeselectItem(item, index);
      return;
    }

    onSelectItem(item, index);
  };

  return(
    <View className={'flex-row flex-wrap gap-x-3 gap-y-3'}>
      {data && data.map((item, index) => {
        return (
          <Badge
            active={item?.selected || false}
            onPress={() => onPress(item, index)}
            color={'white'}
            activeColor={'muted'}
            title={item.title}
          />
        )
      })}
    </View>
  );
};

export default MultiBadgeList;
