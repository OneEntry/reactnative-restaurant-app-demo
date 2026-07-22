import React from 'react';
import MapView, {Marker, PROVIDER_DEFAULT, UrlTile} from 'react-native-maps';
import {layoutWidth} from '@/constants/sizes';
import {useAppSelector} from '@/state/hooks';
import {IPagesEntity} from 'oneentry/dist/pages/pagesInterfaces';

type Props = {
  selected?: IPagesEntity;
}

const initialRegion = {
  latitude: 25.204267,
  longitude: 55.271206,
  latitudeDelta: 0.0922,
  longitudeDelta: 0.0521,
}

const RestaurantMap: React.FC<Props> = ({selected}) => {
  const data = useAppSelector(state => state.restaurantsReducer.restaurants);
  return(
    <MapView
      provider={PROVIDER_DEFAULT}
      style={{ height: 200, width: layoutWidth, borderRadius: 10 }}
      region={initialRegion}
      customMapStyle={[]}
      showsUserLocation
      loadingEnabled
      mapType="none"
    >
      <UrlTile
        urlTemplate="http://c.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maximumZ={19}
      />
      {!selected && data?.map((item, index) => {

        if (item?.attributeValues?.lat?.value && item?.attributeValues?.long?.value) {
          return <Marker key={index} coordinate={{latitude: Number(item?.attributeValues?.lat?.value) || 0, longitude: Number(item?.attributeValues?.long?.value) || 0}} />
        }
        return null;
      })}
      {selected && !!selected?.attributeValues?.lat?.value && !!selected?.attributeValues?.long?.value ? (
        <Marker
          coordinate={{latitude: Number(selected?.attributeValues?.lat?.value) || 0, longitude: Number(selected?.attributeValues?.long?.value) || 0}}
        />) : null}
    </MapView>
  );
};

export default RestaurantMap;
