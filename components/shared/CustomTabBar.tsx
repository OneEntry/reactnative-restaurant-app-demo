import React, {useEffect} from 'react';
import {View, Dimensions, ImageBackground} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {BlurView} from 'expo-blur';
import MaskedView from '@react-native-masked-view/masked-view';
import {HapticTab} from '@/components/shared/HapticTab';
import {hideModal, showModal} from '@/components/shared/GlobalModalPortal';
import {Colors} from '@/constants/Colors';
import CustomImage from '@/components/shared/CustomImage';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {router} from 'expo-router';
import {useAuth} from '@/state/contexts/AuthContext';
import {Paragraph} from '@/components/shared/Paragraph';
import AppButton from '@/components/shared/AppButton';
import ProfileModalContent from '@/components/content/delivery/ProfileModal/ProfileModalContent';
import OrdersModal from '@/components/content/delivery/OrdersModal/OrdersModal';
import Animated, {runOnJS, runOnUI, useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import BookingOrdersContent from '@/components/content/booking/BookingOrdersContent';
import {addRedirectTo} from '@/state/reducers/systemContentSlice';

const {width} = Dimensions.get('screen');
const height = 76;

const TabBarBackground = () => {
  const scaleX = width / 393;

  return (
    <MaskedView
      style={{width, height, position: 'absolute', bottom: 0}}
      maskElement={
        <Svg width={width} height={height} viewBox={`0 0 ${width} 76`}>
          <Path
            d="M283.141 0C266.048 0 254.296 0 241.904 24.2095C237.132 32.3511 225.523 55.664 196.5 55.6999C167.477 55.664 155.868 32.3511 151.096 24.2095C138.668 0 126.917 0 109.859 0H0V76H196.358H196.642H393V0H283.141Z"
            scaleX={scaleX}
            fill="black"
          />
        </Svg>
      }>
      <BlurView intensity={30} tint="default" style={{width, height}} />

      <View style={{width, height, opacity: 1}} className={'bg-mid'} />
    </MaskedView>
  );
};

const CustomTabBar = ({isBooking}: {isBooking?: boolean}) => {
  const isBottomSheetOpen = useAppSelector(state => state.menuReducer?.isOpen);
  const menu = useAppSelector(state => isBooking ? state.menuReducer?.bookingMenu : state.menuReducer?.deliveryMenu);
  const cartLength = useAppSelector(state =>
    state.userStateReducer.cart.reduce(
      (length, current) => current.quantity + length,
      0,
    ),
  );
  const cartItems = useAppSelector(state => state.userStateReducer.cartLength);
  const {user, logOut} = useAuth();
  const dispatch = useAppDispatch();

  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));


  useEffect(() => {
    runOnUI(() => {
      runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);

      scale.value = withTiming(1.5, { duration: 100 }, () => {
        scale.value = withTiming(1, { duration: 100 });
      });
    })();
  }, [cartItems]);

  const onPress = (page?: string) => {
    switch (page) {
      case 'restaurants':
        router.navigate('/(booking)/restaurants');
        break;
      case 'cart':
        if (!user) {
          router.push('/(auth)');
          dispatch(addRedirectTo('/(delivery)/cart'));

          break;
        }
        router.push('/(delivery)/cart');
        break;

      case 'menu':
        router.push('/(delivery)/menu');
        break;
      case 'booking_orders':
        if (!user) {
          router.navigate('/(auth)');
          dispatch(addRedirectTo('/(booking)'));

          break;
        }
        showModal(<BookingOrdersContent />);
        break;
      case 'bookings':
        if (!user) {
          router.navigate('/(auth)');
          dispatch(addRedirectTo('/(booking)/create_booking'));

          break;
        }
        router.push('/(booking)/create_booking');
        break;
      case 'profile':
        if (!user) {
          router.navigate('/(auth)');
          break;
        }
        showModal(<ProfileModalContent />);
        break;
      case 'orders':
        if (!user) {
          router.navigate('/(auth)');
          dispatch(addRedirectTo('/(delivery)/menu'));

          break;
        }
        showModal(<OrdersModal />);
        break;
      case 'go_to_delivery':
          router.push('/(delivery)/menu');
          break;
      case 'go_to_booking':
          router.push('/(booking)/restaurants');
          break;
      default:
        showModal(
          <ImageBackground
            source={require('../../assets/images/background.png')}
            style={{height: 100}}
            resizeMode="cover"
            imageStyle={{opacity: 1}}
          />,
        );
        break;
    }
  };

  return (
    <View className={'z-50'}>
      <TabBarBackground />
      <View
        className={
          'absolute flex-row bottom-[30px] w-screen items-end justify-center'
        }>
        {menu?.map((route, index) => {
          const isFocused = false;

          if (index === 2) {
            return (
              <HapticTab
                key={route.pageUrl}
                onPress={() =>
                  isBottomSheetOpen
                    ? hideModal()
                    : onPress(route?.pageUrl || '')
                }
                className={`${isBottomSheetOpen ? 'border-sm border-white' : 'bg-primary'} mb-2 items-center justify-center rounded-full w-[46px] h-[46px] mx-6`}>
                <CustomImage
                  color={isFocused ? Colors.primary : undefined}
                  height={isBottomSheetOpen ? 14 : 24}
                  width={isBottomSheetOpen ? 14 : 24}
                  rounded={false}
                  className={'rounded-none'}
                  contentFit={'contain'}
                  source={
                    isBottomSheetOpen
                      ? require('../../assets/images/x.svg')
                      : route?.attributeValues?.menu_icon?.value?.downloadLink
                  }
                />
                {!isBooking && cartLength && !isBottomSheetOpen && (
                  <Animated.View
                    style={animatedStyle}
                    className={
                      'w-4 h-4 bg-white rounded-full absolute top-2 right-1 items-center justify-center'
                    }>
                    <Paragraph size={11} weight={'500'} color={'black'}>
                      {cartLength}
                    </Paragraph>
                  </Animated.View>
                )}
              </HapticTab>
            );
          }

          return (
            <HapticTab
              key={route.pageUrl}
              onPress={() => {
                onPress(route.pageUrl as string);
              }}
              className={'flex-1 items-center justify-center'}>
              <CustomImage
                color={isFocused ? Colors.primary : undefined}
                height={24}
                width={24}
                rounded={false}
                className={'rounded-none'}
                contentFit={'contain'}
                source={route?.attributeValues?.menu_icon?.value?.downloadLink}
              />
            </HapticTab>
          );
        })}
      </View>
    </View>
  );
};

export default CustomTabBar;
