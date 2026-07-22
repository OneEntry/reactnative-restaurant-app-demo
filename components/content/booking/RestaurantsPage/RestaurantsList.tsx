import React, {Dispatch, memo, useEffect} from 'react';
import {TouchableOpacity, View} from 'react-native';
import {useGetNestedPagesQuery} from '@/api';
import {useAppDispatch} from '@/state/hooks';
import {addUniqueRestaurants} from '@/state/reducers/restaurantsSlice';
import {Paragraph} from '@/components/shared/Paragraph';
import {getStringAttr} from '@/utils/attrs';

type ScheduleTimePoint = {hours: number; minutes: number};
type ScheduleValueItem = {
  values?: Array<{
    times?: Array<Array<ScheduleTimePoint>>;
  }>;
};

const pad2 = (n?: number): string => (typeof n === 'number' ? String(n).padStart(2, '0') : '00');

/**
 * openCloseFromSchedule — earliest start / latest end across all slots of the first day of the schedule.
 * Backend stores 30-min slots, so `times[0][0]` is the opening slot and `times[N-1][1]` is the closing slot.
 */
const openCloseFromSchedule = (
  schedule: ScheduleValueItem[] | undefined,
): {open?: ScheduleTimePoint; close?: ScheduleTimePoint} => {
  const times = schedule?.[0]?.values?.[0]?.times;
  if (!times?.length) return {};
  let open = times[0]?.[0];
  let close = times[times.length - 1]?.[1];
  for (const slot of times) {
    const s = slot?.[0];
    const e = slot?.[slot.length - 1];
    if (s && open && (s.hours < open.hours || (s.hours === open.hours && s.minutes < open.minutes))) open = s;
    if (e && close && (e.hours > close.hours || (e.hours === close.hours && e.minutes > close.minutes))) close = e;
  }
  return {open, close};
};

type Props = {
  selectedRestaurant?: number;
  setSelectedRestaurant: Dispatch<number | undefined>;
}

const RestaurantsList: React.FC<Props> = ({selectedRestaurant, setSelectedRestaurant}) => {
  const {data} = useGetNestedPagesQuery({url: 'restaurants'});
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (data) {
      dispatch(addUniqueRestaurants(data));
    }
  }, [data]);

  const toggleSelected = (id: number) => {
    if (id === selectedRestaurant) {
      setSelectedRestaurant(undefined);
    } else {
      setSelectedRestaurant(id);
    }
  }

  return(
    <View className={'gap-4 px-layout mt-6'}>
      {data?.map((item, index) => {
        const schedule = item?.attributeValues?.schedule?.value as ScheduleValueItem[] | undefined;
        const {open, close} = openCloseFromSchedule(schedule);
        return (
          <TouchableOpacity
            onPress={() => toggleSelected(item.id)}
            style={{backgroundColor: item.id === selectedRestaurant ? 'rgba(236, 114, 43, 0.3)' : 'transparent'}}
            className={'border-sm rounded-sm border-primary min-h-[78px] py-3 px-4 flex-row items-center gap-3'}
            key={index + 'rest'}
          >
            <View>
              <View className={'w-12 h-12 rounded-full border-sm border-primary items-center justify-center'}>
                <Paragraph size={16} weight={'400'} color={'primary'}>
                  {index + 1}
                </Paragraph>
              </View>
            </View>
            <View className={'items-center justify-center flex-1 gap-1'}>
              <Paragraph size={14} weight={'500'} color={'primary'}>
                {item?.localizeInfos?.title?.toUpperCase()}
              </Paragraph>
              <Paragraph size={12} weight={'400'} color={'primary'} className={'text-center'}>
                {getStringAttr(item, 'address')}
              </Paragraph>
              {open?.hours != null && close?.hours != null && (
                <Paragraph size={12} weight={'400'} color={'primary'}>
                  {`${pad2(open.hours)}:${pad2(open.minutes)} - ${pad2(close.hours)}:${pad2(close.minutes)}`}
                </Paragraph>
              )}
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default memo(RestaurantsList);
