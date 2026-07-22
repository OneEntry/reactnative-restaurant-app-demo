import React, {useEffect, useMemo} from 'react';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {Dropdown} from 'react-native-element-dropdown';
import {Colors} from '@/constants/Colors';
import {Paragraph} from '@/components/shared/Paragraph';
import {useGetNestedPagesQuery} from '@/api';
import {addUniqueRestaurants} from '@/state/reducers/restaurantsSlice';

type Props = {
  title?: string;
  value?: number;
  setValue: (value: number) => void;
  error?: string;
}

const RestaurantSelect: React.FC<Props> = ({value, setValue, error,title}) => {
  const restaurants = useAppSelector(state => state.restaurantsReducer.restaurants);
  const dispatch = useAppDispatch();
  // Fallback fetch: if the user navigates straight to create_booking without
  // visiting the restaurants list first, the redux store is empty and the
  // dropdown would be blank. Load nested restaurant pages on mount.
  const {data: nested} = useGetNestedPagesQuery(
    {url: 'restaurants'},
    {skip: restaurants.length > 0},
  );
  useEffect(() => {
    if (nested?.length) dispatch(addUniqueRestaurants(nested));
  }, [nested, dispatch]);

  const dropdownItems = useMemo(() => {
    return restaurants.map(restaurant => ({label: restaurant.localizeInfos.title, value: restaurant.id}));
  }, [restaurants]);
  return(
    <>
      <Dropdown
        data={dropdownItems}
        labelField="label"
        valueField="value"
        placeholder={title}
        searchPlaceholder="Search..."
        value={value}
        onChange={item => {
          setValue(item.value);
        }}
        placeholderStyle={{color: Colors.primary}}
        style={{backgroundColor: Colors.muted, padding: 10, borderRadius: 5}}
        containerStyle={{backgroundColor: Colors.muted, padding: 10, borderRadius: 5, borderColor: 'transparent'}}
        selectedTextStyle={{color: Colors.primary}}
        itemTextStyle={{color: Colors.mid}}
        itemContainerStyle={{backgroundColor: 'transparent'}}
      />
      {error && <Paragraph color={'red'} size={12} weight={'400'}>{error}</Paragraph>}
    </>

  );
};

export default RestaurantSelect;
