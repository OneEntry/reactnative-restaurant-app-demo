import React from 'react';
import {ImageBackground, StyleSheet, View} from 'react-native';
import AppButton from '@/components/shared/AppButton';
import {Screen} from '@/components/shared/Screen';
import {Paragraph} from '@/components/shared/Paragraph';
import {ErrorBoundaryProps} from 'expo-router';

const GlobalError = ({error, retry}: ErrorBoundaryProps) => {
  const onSendReport = async () => {
    const url =
      'https://oe-restaurants.oneentry.cloud' + '/api/content/form-data';
    const token =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJuYW1lIjoicmVhY3QtbmF0aXZlIiwic2VyaWFsTnVtYmVyIjoyLCJpYXQiOjE3NDUwNDA3NTgsImV4cCI6MTc3NjU3Njc0NX0.3usPulA5daTG32Py9kiegxTrkDr62sjwkU2qQnABrxs';
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-app-token': token,
        },
        body: JSON.stringify({
          formIdentifier: 'crush_reports',
          formData: {
            en_US: [
              {
                marker: 'error_message',
                type: 'string',
                value: error.message,
              },
            ],
          },
        }),
      });
      if (response.ok) {
        alert('Error reported successfully');
      } else {
        alert('Error while reporting error: ' + response.statusText);
      }
    } catch (error: any) {
      alert('Error while reporting error: ' + error.message);
    }
  };
  return (
    <Screen isFlex edges={['horizontal', 'top']}>
      <ImageBackground
        source={require('../assets/images/background.png')}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
        imageStyle={{opacity: 0.4}}
      />
      <View className={'justify-between flex-1 pb-[63px]'}>
        <View>
          <Paragraph size={36} weight={'600'}>
            An error occurred
          </Paragraph>
          <Paragraph
            className={'mt-4'}
            size={20}
            color={'light'}
            weight={'400'}>
            Message:
          </Paragraph>
          <Paragraph size={24} weight={'400'}>
            {error.message}
          </Paragraph>
        </View>
        <View className={'gap-y-5'}>
          <AppButton
            onPress={onSendReport}
            color={'muted'}
            paragraphColor={'primary'}>
            SEND REPORT
          </AppButton>
          <AppButton onPress={retry} color={'primary'}>
            RETRY
          </AppButton>
        </View>
      </View>
    </Screen>
  );
};

export default GlobalError;
