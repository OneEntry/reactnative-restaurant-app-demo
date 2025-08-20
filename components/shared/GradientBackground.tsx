import React from 'react';
import {LinearGradient} from 'expo-linear-gradient';
import {View, StyleSheet} from 'react-native';
import {layoutHeight} from '@/constants/sizes';

type Props = {
  children: React.ReactNode;
};

const GradientBackground: React.FC<Props> = ({children}) => {
  return (
    <View style={styles.container}>
      <LinearGradient
        // Button Linear Gradient
        colors={['#2e1b2c', '#3a1825', '#000000']}
        start={{x: 0.5, y: 0}}
        end={{x: 0.5, y: 1}}
        style={styles.background}
      />
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    // alignItems: 'center',
    // justifyContent: 'center',
  },
  background: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    width: '100%',
    height: layoutHeight,
  },
  button: {
    flex: 1,
  },
  text: {
    backgroundColor: 'transparent',
    fontSize: 15,
    color: '#fff',
  },
});

export default GradientBackground;
