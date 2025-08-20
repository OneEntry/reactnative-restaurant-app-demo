import React from 'react';
import CustomInput from '@/components/shared/CustomInput';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {setComment} from '@/state/reducers/orderSlice';

type Props = {
  value: string;
  setValue: (value: string) => void;
};

const CommentForOrder: React.FC<Props> = ({value, setValue}) => {
  const {comment_order} = useAppSelector(
    state => state.systemContentReducer.content,
  );

  return (
    <CustomInput
      value={value}
      onChangeText={setValue}
      placeholder={comment_order}
      type={'compact'}
      style={{backgroundColor: undefined}}
    />
  );
};

export default CommentForOrder;
