import React, {useState} from 'react';
import {Screen} from '@/components/shared/Screen';
import RestaurantInfo from '@/components/content/booking/RestaurantsPage/RestaurantInfo';
import RestaurantsList from '@/components/content/booking/RestaurantsPage/RestaurantsList';
import {ScrollView, View} from 'react-native';

type Props = {

}

const Restaurants: React.FC<Props> = ({}) => {
  const [selectedRestaurant, setSelectedRestaurant] = useState<number>();
  return(
    <Screen isFull background>
      <ScrollView>
        <RestaurantInfo selectedRestaurant={selectedRestaurant} />
        <RestaurantsList selectedRestaurant={selectedRestaurant} setSelectedRestaurant={setSelectedRestaurant} />
        <View className={'h-28'} />
      </ScrollView>
    </Screen>
  );
};

export default Restaurants;
