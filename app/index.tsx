import React, {useEffect} from 'react';
import {Screen} from '@/components/shared/Screen';
import {ImageBackground, StyleSheet, View} from 'react-native';
import IndexPageContent from '@/components/content/delivery/Index/IndexPageContent';
import {Redirect, router} from 'expo-router';

type Props = {};

const Index: React.FC<Props> = ({}) => {
  return (
    <Screen isFlex edges={['horizontal', 'top']}>
      <ImageBackground
        source={require('../assets/images/background.png')}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
        imageStyle={{opacity: 0.5}}
      />
      <IndexPageContent />
    </Screen>
  );
};

export default Index;
