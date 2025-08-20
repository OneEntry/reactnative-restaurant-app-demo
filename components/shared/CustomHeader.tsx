import React from 'react';
import {ImageBackground, TouchableOpacity, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import GoBackButton from '@/components/shared/GoBackButton';
import CustomImage from '@/components/shared/CustomImage';
import {NativeStackHeaderProps} from '@react-navigation/native-stack';
import {BottomTabHeaderProps} from '@react-navigation/bottom-tabs';
import {Paragraph} from '@/components/shared/Paragraph';
import {useAppSelector} from '@/state/hooks';
import {Colors} from '@/constants/Colors';
import {showModal} from '@/components/shared/GlobalModalPortal';
import DeliveryCategoriesContent from '@/components/content/delivery/DeliveryCategoriesModal/DeliveryCategoriesContent';
import FavoritesModalContent from '@/components/content/delivery/FavoritesModal/FavoritesModalContent';
import ContactModal from '@/components/content/delivery/ContactModal/ContactModal';
import {BlurView} from 'expo-blur';

type Props = (NativeStackHeaderProps | BottomTabHeaderProps) & {
  isAuth?: boolean;
  isBooking?: boolean;
};

const CustomHeader: React.FC<Props> = ({isAuth, isBooking, ...props}) => {
  const {top} = useSafeAreaInsets();
  const {options, route} = props;
  const {oneentry_logo} = useAppSelector(
    state => state.systemContentReducer.content,
  );

  const isMenu = route.name === 'menu';
  const isRestaurants = route.name === 'restaurants';
  const isProduct = route.name === 'product/[id]';

  if (isAuth) {
    return (
      <View style={{backgroundColor: 'transparent', paddingTop: top}}>
        <View
          className={
            'flex-row justify-between items-center h-[50px] mx-layout'
          }>
          <View className={'flex-row gap-x-2 items-center'}>
            <GoBackButton color={Colors.primary} />
          </View>

          <View
            className={
              'absolute w-full h-full items-center justify-center z-0'
            }>
            <Paragraph size={20} weight={'600'} color={'primary'}>
              {options.title}
            </Paragraph>
          </View>
        </View>
      </View>
    );
  }

  const onCategoriesOpen = () => {
    showModal(
      <DeliveryCategoriesContent />
    );
  };

  const onChatOpen = () => {
    showModal(
      <ContactModal />
    );
  };

  const onFavoritesOpen = () => {
    showModal(
      <FavoritesModalContent />
    );
  };

  return (
    <View
      style={{
        backgroundColor: !isProduct && !isRestaurants ? 'transparent' : Colors.muted,
        paddingTop: top,
      }}
    >
      {isRestaurants && (
        <BlurView intensity={10} tint="default" style={{width: '100%', height: 50 + top, position: 'absolute', bottom: 0}} />
      )}

      <View
        className={'flex-row justify-between items-center h-[50px] mx-layout'}>
        <View className={'flex-row gap-x-4 items-center'}>
          <View className={'z-50'}>
            <GoBackButton />
          </View>
          {!isBooking && (
              <TouchableOpacity
                className={'z-50'}
                onPress={onCategoriesOpen}>
                <CustomImage
                  width={20}
                  height={20}
                  source={require('../../assets/icons/menu.svg')}
                />
              </TouchableOpacity>
            )}
        </View>

        <View
          className={'absolute w-full h-full items-center justify-center z-0'}>
          {isMenu && (
            <CustomImage
              width={131}
              height={40}
              source={oneentry_logo}
              transparent
            />
          )}
          {!isMenu && (
            <Paragraph size={20} weight={'600'} color={'white'}>
              {options.title}
            </Paragraph>
          )}
        </View>

        <View className={'flex-row gap-x-2 items-center'}>
          {!isBooking && (
            <TouchableOpacity onPress={onFavoritesOpen}>
                <CustomImage
                  width={20}
                  height={20}
                  source={require('../../assets/icons/favorites.png')}
                />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={onChatOpen}>
            <CustomImage
              width={20}
              height={20}
              source={require('../../assets/icons/contacts.svg')}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default CustomHeader;
