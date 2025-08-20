import React from 'react';
import {View} from 'react-native';
import {Paragraph} from '@/components/shared/Paragraph';
import CustomImage from '@/components/shared/CustomImage';

type Props = {

}

const ContactModal: React.FC<Props> = ({}) => {
  return(
    <View>
      <View className={'items-center'}>
        <Paragraph color={'white'} size={20} weight={'500'}>
          Support
        </Paragraph>
      </View>

      <View className={'items-center justify-center border-sm border-white rounded-md p-4 mt-5 gap-5'}>
        <Paragraph color={'white'} size={16} weight={'400'}>
          Would you like to ask a question?
        </Paragraph>
        <CustomImage width={52} height={52} source={require('@/assets/icons/whatsapp.png')} />
      </View>
    </View>
  );
};

export default ContactModal;
