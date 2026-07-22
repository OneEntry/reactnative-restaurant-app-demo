import React, {useEffect, useMemo} from 'react';
import {Picker} from '@react-native-picker/picker';
import dayjs from 'dayjs';
import {View} from 'react-native';
import {layoutWidth} from '@/constants/sizes';
import {Colors} from '@/constants/Colors';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {setTimeISO} from '@/state/reducers/orderSlice';
import {Paragraph} from '@/components/shared/Paragraph';

type Props = {
  available: Record<string, any>;
  onChange: (value: string) => void;
};

const currentHour = dayjs().format('HH:mm');

const DatePicker: React.FC<Props> = ({available, onChange}) => {
  const [dateValue, setDateValue] = React.useState(
    dayjs().format('YYYY-MM-DD'),
  );
  const [timeValue, setTimeValue] = React.useState('');
  const today = dayjs();
  const tomorrow = today.add(1, 'day');

  const formatDate = (dateStr: string) => {
    const date = dayjs(dateStr);
    if (date.isSame(today, 'day')) return 'today';
    if (date.isSame(tomorrow, 'day')) return 'tomorrow';
    return date.format('DD.MM');
  };

  useEffect(() => {
    if (dateValue && available[dateValue]) {
      setTimeValue(available[dateValue][0][0][0]?.hours + ':' + available[dateValue][0][0][0]?.minutes);
    }
  }, [available, dateValue]);

  useEffect(() => {
    if (dateValue && timeValue) {
      onChange(dayjs(dateValue + ' ' + timeValue).format('YYYY-MM-DD HH:mm'));
    }
  }, [dateValue, timeValue]);

  const action = (value: string) => {
    setDateValue(value);
  };

  return (
    <View className={'flex-row'}>
      <View className={'absolute w-full h-full items-center justify-center'}>
        <View className={'w-full h-14 bg-black rounded-md'} />
      </View>
      <Picker
        // On iOS `Picker.Item#color` is ignored — the wheel item color must be
        // set via the parent `Picker`'s `itemStyle`. Without this the white
        // labels stay default-black and disappear against the dark highlight bar.
        itemStyle={{width: layoutWidth / 2, color: Colors.white}}
        selectedValue={dateValue}
        onValueChange={action}>
        {Object.entries(available).map(([dateIso, value], index) => {
          return (
            <Picker.Item
              color={Colors.white}
              style={{backgroundColor: Colors.dark}}
              key={index + 'd'}
              label={formatDate(dateIso)}
              value={dateIso}
            />
          );
        })}
      </Picker>
      <Picker
        itemStyle={{width: layoutWidth / 2, color: Colors.white}}
        selectedValue={timeValue}
        onValueChange={value => {
          setTimeValue(value);
        }}>
        {available[dateValue]?.[0]?.map((times: {hours: number; minutes: number}[], index: number) => {
          return (
            <Picker.Item
              color={Colors.white}
              key={index + 't'}
              label={times[0].hours + ':' + (times[0].minutes < 10 ? '0' + times[0].minutes : times[0].minutes)}
              value={times[0].hours + ':' + times[0].minutes}
            />
          );
        })}
      </Picker>
    </View>
  );
};

export default DatePicker;
