import React, {useMemo} from 'react';
import {TouchableOpacity, View} from 'react-native';
import CustomImage from '@/components/shared/CustomImage';
import {Paragraph} from '@/components/shared/Paragraph';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {showModal} from '@/components/shared/GlobalModalPortal';
import SelectTimeModal from '@/components/shared/SelectTimeModal';

type Props = {
  onChange: (value: string) => void;
  value: string;
};

function getRandomBetween40And50() {
  return Math.floor(Math.random() * (50 - 40 + 1)) + 40;
}

const SelectTimeForOrder: React.FC<Props> = ({onChange, value}) => {
  const {time_text, by_the_time, as_soon_as_possible} = useAppSelector(
    state => state.systemContentReducer.content,
  );
  const [selectedOption, setSelectedOption] = React.useState<'asap' | 'byTime'>(
    'asap',
  );

  const handleSelectOption = (option: 'asap' | 'byTime') => {
    if (option === 'byTime') {
      showModal(<SelectTimeModal onChange={onChange} set={'delivery_order'} attributeMarker={'delivery_time'} />);
    }

    if (option === 'asap') {
      onChange('');
    }

    setSelectedOption(option);
  };
  const randomTime = useMemo(() => {
    return getRandomBetween40And50();
  }, []);

  return (
    <View className={'gap-1'}>
      <View className={'flex-row items-center gap-2 mb-2'}>
        <CustomImage
          width={20}
          height={20}
          source={require('../../../../assets/icons/time.svg')}
        />
        <Paragraph color={'white'} size={16} weight={'500'}>
          {time_text}
        </Paragraph>
      </View>
      <View className={'items-start gap-3 mb-2'}>
        <TouchableOpacity
          onPress={() => handleSelectOption('asap')}
          className={'flex-row items-center gap-2'}>
          <View
            className={`w-4 h-4 rounded-full ${selectedOption === 'asap' ? 'bg-primary' : 'border-white bg-transparent border-sm'}`}
          />
          <Paragraph color={'white'} size={16} weight={'400'}>
            {as_soon_as_possible} (~{randomTime} min)
          </Paragraph>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handleSelectOption('byTime')}
          className={'flex-row items-center gap-2'}>
          <View
            className={`w-4 h-4 rounded-full ${selectedOption === 'byTime' ? 'bg-primary' : 'bg-transparent border-sm border-white'}`}
          />
          <Paragraph color={'white'} size={16} weight={'400'}>
            {by_the_time}
          </Paragraph>
          {value && (
            <View className={'py-1 px-2 border-white border-sm rounded-xs'}>
              <Paragraph>{value}</Paragraph>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default SelectTimeForOrder;
