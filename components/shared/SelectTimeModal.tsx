import React, {memo} from 'react';
import {FlatList, View} from 'react-native';
import useGetSchedule from '@/hooks/useGetSchedule';
import DatePicker from '@/components/content/delivery/create_order/DatePicker';
import AppButton from '@/components/shared/AppButton';
import {hideModal} from '@/components/shared/GlobalModalPortal';
import useGetScheduleByPageId from '@/hooks/useGetScheduleByPageId';

type Props = {
  attributeMarker?: string;
  set?: string,
  pageId?: number
  onChange: (value: string) => void;
  value?: string
};

const SelectTimeModal: React.FC<Props> = ({attributeMarker, set, pageId, onChange, value}) => {
  const {available} = useGetSchedule({attributeMarker: attributeMarker || '', set: set || ''});
  const {available: available2} = useGetScheduleByPageId({id: pageId, attributeMarker: 'schedule'});


  return (
    <View className={'flex-1'}>
      {Object.keys(available)?.length && (
        <DatePicker onChange={onChange} available={available} />
      )}

      {Object.keys(available2)?.length && (
        <DatePicker onChange={onChange} available={available2} />
      )}
      <AppButton title={'Apply'} onPress={() => hideModal()} />
    </View>
  );
};

export default memo(SelectTimeModal);
