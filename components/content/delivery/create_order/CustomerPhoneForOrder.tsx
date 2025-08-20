import React, {useState} from 'react';
import {TouchableOpacity, View} from 'react-native';
import CustomImage from '@/components/shared/CustomImage';
import {Paragraph} from '@/components/shared/Paragraph';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {setPhone} from '@/state/reducers/orderSlice';
import CustomInput from '@/components/shared/CustomInput';

type Props = {
  value: string;
  setValue: (value: string) => void;
};

const CustomerPhoneForOrder: React.FC<Props> = ({value, setValue}) => {
  const [visible, setVisible] = useState<boolean>(false);
  const {another_person_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );

  return (
    <View className={'gap-2'}>
      <TouchableOpacity onPress={() => setVisible(!visible)} className={'flex-row items-center gap-3'}>
        <View
          className={`${visible ? 'bg-primary' : 'border border-white'} w-[18px] h-[18px] rounded-xs items-center justify-center`}>
          <CustomImage
            width={12}
            height={12}
            source={require('@/assets/icons/swoosh.svg')}
          />
        </View>
        <Paragraph size={14} weight={'400'} color={'light'}>
          {another_person_text}
        </Paragraph>
      </TouchableOpacity>
      {visible && (
        <CustomInput
          value={value}
          onChangeText={setValue}
          placeholder={'phone'}
          type={'compact'}
          style={{backgroundColor: undefined}}
        />
      )}
    </View>
  );
};

export default CustomerPhoneForOrder;
