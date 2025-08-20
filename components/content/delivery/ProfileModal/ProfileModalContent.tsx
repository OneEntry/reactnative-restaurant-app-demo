import React, {useState} from 'react';
import {useAuth} from '@/state/contexts/AuthContext';
import {TouchableOpacity, View} from 'react-native';
import CustomImage from '@/components/shared/CustomImage';
import {Paragraph} from '@/components/shared/Paragraph';
import CustomInput from '@/components/shared/CustomInput';
import {Colors} from '@/constants/Colors';
import ProfileForm from '@/components/content/delivery/ProfileModal/ProfileForm';
import AddressForm from '@/components/content/delivery/ProfileModal/AddressForm';

type Props = {};

const ProfileModalContent: React.FC<Props> = ({}) => {
  const [visibleProfile, setVisibleProfile] = useState<boolean>(false);
  const [visibleAddress, setVisibleAddress] = useState<boolean>(false);
  return (
    <View>
      <View>
        <View className={''}>
          <TouchableOpacity
            onPress={() => setVisibleProfile(!visibleProfile)}
            className={'flex-row items-center gap-2 mb-3'}>
            <CustomImage
              width={20}
              height={20}
              source={require('@/assets/icons/mail.svg')}
            />
            <Paragraph color={'white'} size={20} weight={'500'}>
              My profile
            </Paragraph>
            <CustomImage
              style={{
                transform: [{rotate: !visibleProfile ? '0deg' : '180deg'}],
              }}
              width={12}
              height={12}
              color={Colors.primary}
              source={require('@/assets/icons/swoosh.svg')}
            />
          </TouchableOpacity>
        </View>
        {visibleProfile && <ProfileForm />}

        <TouchableOpacity
          onPress={() => setVisibleAddress(!visibleAddress)}
          className={'flex-row items-center gap-2 mb-3 mt-5'}>
          <CustomImage
            width={20}
            height={20}
            source={require('@/assets/icons/location.svg')}
          />
          <Paragraph color={'white'} size={20} weight={'500'}>
            Address
          </Paragraph>
          <CustomImage
            style={{
              transform: [{rotate: !visibleAddress ? '0deg' : '180deg'}],
            }}
            width={12}
            height={12}
            color={Colors.primary}
            source={require('@/assets/icons/swoosh.svg')}
          />
        </TouchableOpacity>

        {visibleAddress && <AddressForm />}
      </View>
    </View>
  );
};

export default ProfileModalContent;
