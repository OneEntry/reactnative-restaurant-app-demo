import React, {useEffect} from 'react';
import {View, Dimensions, ImageBackground, type ViewProps} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {BlurView} from 'expo-blur';
import RNMaskedView from '@react-native-masked-view/masked-view';
import {HapticTab} from '@/components/shared/HapticTab';
import {hideModal, showModal} from '@/components/shared/GlobalModalPortal';
import {Colors} from '@/constants/Colors';
import CustomImage from '@/components/shared/CustomImage';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {router, usePathname} from 'expo-router';
import {useAuth} from '@/state/contexts/AuthContext';
import {Paragraph} from '@/components/shared/Paragraph';
import AppButton from '@/components/shared/AppButton';
import ProfileModalContent from '@/components/content/delivery/ProfileModal/ProfileModalContent';
import OrdersModal from '@/components/content/delivery/OrdersModal/OrdersModal';
import Animated, {runOnJS, runOnUI, useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import BookingOrdersContent from '@/components/content/booking/BookingOrdersContent';
import {addRedirectTo} from '@/state/reducers/systemContentSlice';
import {findFirstImageDownloadLink, getImageDownloadLink} from '@/utils/attrs';

// masked-view 0.3.2 types extend RN's `NativeMethods`, which RN 0.88 no longer exports —
// the class stops being a valid JSX type. Same runtime component, re-typed by its props.
const MaskedView = RNMaskedView as unknown as React.ComponentType<
  ViewProps & {maskElement: React.ReactElement; androidRenderingMode?: 'software' | 'hardware'}
>;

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
  const pathname = usePathname();

  // Skip navigation when the target route matches the current pathname —
  // otherwise expo-router pushes the same screen onto the stack again, which
  // remounts it (bad for scroll position and any in-flight state).
  //
  // expo-router's `usePathname()` strips group segments (e.g. `/menu`, not
  // `/(delivery)/menu`), so we strip them from the target too before compare.
  const stripGroups = (p: string) => p.replace(/\/\([^)]+\)/g, '') || '/';
  const goIfNew = (target: string, method: 'push' | 'navigate' = 'push') => {
    if (stripGroups(pathname || '') === stripGroups(target)) return;
    if (method === 'navigate') router.navigate(target as any);
    else router.push(target as any);
  };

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
        goIfNew('/(booking)/restaurants', 'navigate');
        break;
      case 'cart':
        if (!user) {
          goIfNew('/(auth)');
          // Landing target after auth is always the flow's home screen,
          // regardless of which specific tab prompted the login.
          dispatch(addRedirectTo('/(delivery)/menu'));

          break;
        }
        goIfNew('/(delivery)/cart');
        break;

      case 'menu':
        goIfNew('/(delivery)/menu');
        break;
      case 'booking_orders':
        if (!user) {
          goIfNew('/(auth)', 'navigate');
          dispatch(addRedirectTo('/(booking)/restaurants'));

          break;
        }
        showModal(<BookingOrdersContent />);
        break;
      case 'bookings':
        if (!user) {
          goIfNew('/(auth)', 'navigate');
          dispatch(addRedirectTo('/(booking)/restaurants'));

          break;
        }
        goIfNew('/(booking)/create_booking');
        break;
      case 'profile':
        if (!user) {
          goIfNew('/(auth)', 'navigate');
          // Profile is available from both flows; pick the current one via `isBooking`.
          dispatch(addRedirectTo(isBooking ? '/(booking)/restaurants' : '/(delivery)/menu'));
          break;
        }
        showModal(<ProfileModalContent />);
        break;
      case 'orders':
        if (!user) {
          goIfNew('/(auth)', 'navigate');
          dispatch(addRedirectTo('/(delivery)/menu'));

          break;
        }
        showModal(<OrdersModal />);
        break;
      case 'go_to_delivery':
        goIfNew('/(delivery)/menu');
        break;
      case 'go_to_booking':
        goIfNew('/(booking)/restaurants');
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
        // Explicit width + left:0 instead of `w-screen`: nativewind on iOS
        // sometimes fails to resolve `w-screen` for absolutely-positioned
        // views, which collapses the row to content-width and drops the
        // leftmost tab off-screen.
        style={{position: 'absolute', bottom: 30, left: 0, right: 0, width}}
        className={'flex-row items-end justify-center'}>
        {menu?.map((route, index) => {
          const isFocused = false;
          const iconSource = findFirstImageDownloadLink(route);
          const menuTitle =
            (route as any)?.localizeInfos?.menuTitle ||
            (route as any)?.localizeInfos?.title ||
            route?.pageUrl ||
            '';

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
                {isBottomSheetOpen || iconSource ? (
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
                        : iconSource
                    }
                  />
                ) : (
                  <Paragraph size={10} weight={'500'} color={'white'}>
                    {String(menuTitle).slice(0, 4).toUpperCase()}
                  </Paragraph>
                )}
                {!isBooking && cartLength > 0 && !isBottomSheetOpen && (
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
              {iconSource ? (
                <CustomImage
                  color={isFocused ? Colors.primary : undefined}
                  height={24}
                  width={24}
                  rounded={false}
                  className={'rounded-none'}
                  contentFit={'contain'}
                  source={iconSource}
                />
              ) : (
                <Paragraph size={10} weight={'500'} color={'primary'}>
                  {String(menuTitle).slice(0, 10)}
                </Paragraph>
              )}
            </HapticTab>
          );
        })}
      </View>
    </View>
  );
};

export default CustomTabBar;
