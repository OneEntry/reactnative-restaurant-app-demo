import React, {useEffect, useMemo} from 'react';
import {Paragraph} from '@/components/shared/Paragraph';
import {View} from 'react-native';
import BadgeList, {BadgeListData} from '@/components/shared/BadgeList';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {addFilter, removeFilter} from '@/state/reducers/catalogParamsSlice';

type Props = {
  block: Record<string, any>;
  marker: string;
};

const FilterBadgesBlock: React.FC<Props> = ({block, marker}) => {
  const filters = useAppSelector(state => state.catalogParamsReducer.filters[marker]);
  const [active, setActive] = React.useState<number | undefined>();
  const dispatch = useAppDispatch();
  const content = block?.value;

  const {badges} = useMemo(() => {
    const badges = content?.filters?.map((item: any, index: number) => ({
      title: item?.title,
      value: index,
    })) || [];

    return {badges};
  }, [block]);

  useEffect(() => {
    if (!filters) {
      setActive(undefined);
      return;
    }

    const index = content?.filters?.findIndex(
      (item: any) => JSON.stringify(item.value) === JSON.stringify(filters)
    );

    if (index !== -1) {
      setActive(index);
    } else {
      setActive(undefined);
    }
  }, [filters, content?.filters]);

  const onSelectItem = (item: BadgeListData, index: number) => {
    if (active === index) {
      dispatch(removeFilter(marker));
      setActive(undefined);
    } else {
      dispatch(addFilter({filter: content?.filters[index]?.value, category: marker}));
      setActive(index);
    }
  };

  const onDeselectItem = () => {
    dispatch(removeFilter(marker));
    setActive(undefined);
  };

  return (
    <View className={'gap-3'}>
      <Paragraph size={16} weight={'500'} color={'primary'}>
        {content?.block_title}
      </Paragraph>
      <BadgeList
        active={active}
        setActive={setActive}
        data={badges}
        onSelectItem={onSelectItem}
        onDeselectItem={onDeselectItem}
      />
    </View>
  );
};

export default FilterBadgesBlock;
