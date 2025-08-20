import React, {Dispatch, memo, useEffect} from 'react';
import {TouchableOpacity, View} from 'react-native';
import {useGetNestedPagesQuery} from '@/api';
import {useAppDispatch} from '@/state/hooks';
import {addUniqueRestaurants} from '@/state/reducers/restaurantsSlice';
import {Paragraph} from '@/components/shared/Paragraph';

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
      {data?.map((item, index) => (
        <TouchableOpacity
          onPress={() => toggleSelected(item.id)}
          style={{backgroundColor: item.id === selectedRestaurant ? 'rgba(236, 114, 43, 0.3)' : 'transparent'}}
          className={'border-sm rounded-sm border-primary h-[78px] px-4 flex-row items-center'}
          key={index + 'rest'}
        >
          <View>
            <View className={'w-12 h-12 rounded-full border-sm border-primary items-center justify-center'}>
              <Paragraph size={16} weight={'400'} color={'primary'}>
                {index + 1}
              </Paragraph>
            </View>
          </View>
          <View className={'items-center justify-around flex-1'}>
            <Paragraph size={16} weight={'400'} color={'primary'}>
              {item?.localizeInfos?.title?.toUpperCase()}
            </Paragraph>
            <Paragraph size={16} weight={'400'} color={'primary'}>
              {item?.attributeValues?.address?.value}
            </Paragraph>
            {item?.attributeValues?.schedule?.value[0]?.values[0]?.times[0][0]?.hours && (
              <Paragraph size={16} weight={'400'} color={'primary'}>
                {(item?.attributeValues?.schedule?.value[0]?.values[0]?.times[0][0]?.hours || '')
                  + ':' +
                  (item?.attributeValues?.schedule?.value[0]?.values[0]?.times[0][0]?.minutes < 10
                    ? item?.attributeValues?.schedule?.value[0]?.values[0]?.times[0][0]?.minutes + '0'
                    : item?.attributeValues?.schedule?.value[0]?.values[0]?.times[0][0]?.minutes || '')
                  + ' - ' +
                  (item?.attributeValues?.schedule?.value[0]?.values[0]?.times[0][1]?.hours || '')
                  + ':' +
                  (item?.attributeValues?.schedule?.value[0]?.values[0]?.times[0][1]?.minutes < 10
                    ? item?.attributeValues?.schedule?.value[0]?.values[0]?.times[0][1]?.minutes + '0'
                    : item?.attributeValues?.schedule?.value[0]?.values[0]?.times[0][1]?.minutes || '')
                }
              </Paragraph>
            )}
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default memo(RestaurantsList);
