import React from 'react';
import {Screen} from '@/components/shared/Screen';
import {Stack} from 'expo-router';
import CustomHeader from '@/components/shared/CustomHeader';
import CustomTabBar from '@/components/shared/CustomTabBar';
import GlobalModalPortal from '@/components/shared/GlobalModalPortal';

type Props = {

}

const Layout: React.FC<Props> = ({}) => {
  return(
    <>
      <Stack
        screenOptions={{
          header: props => <CustomHeader isBooking {...props} />,
          headerTransparent: true,
        }}>
        <Stack.Screen name={'restaurants'} key={'restaurants'} />
        <Stack.Screen name={'create_booking'} key={'create_booking'} />
        <Stack.Screen name={'submit_booking'} key={'submit_booking'} />
        <Stack.Screen name={'message'} key={'message'} />
      </Stack>
      <CustomTabBar isBooking={true} />
      <GlobalModalPortal />
    </>
  );
};

export default Layout;
