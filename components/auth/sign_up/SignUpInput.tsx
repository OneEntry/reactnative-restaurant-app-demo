import React from 'react';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import CustomInput, {InputValue} from '@/components/shared/CustomInput';
import {addFieldSignUp} from '@/state/reducers/SignUpFieldsSlice';
import {View} from 'react-native';

type Props = {
  multiline?: boolean;
  title: string;
  validators?: Record<string, any>;
  marker: string;
  autoCapitalize?: boolean;
  field: InputValue;
};

const SignUpInput: React.FC<Props> = ({
  multiline,
  title,
  validators,
  autoCapitalize,
  marker,
  field,
}) => {
  const {invalid_input_value} = useAppSelector(
    state => state.systemContentReducer.content,
  );
  const dispatch = useAppDispatch();

  const onChange = (value: InputValue) => {
    dispatch(addFieldSignUp({[marker]: value}));
  };

  return (
    <View>
      <CustomInput
        validators={validators}
        title={title}
        value={field}
        setValue={onChange}
        multiline={multiline}
        numberOfLines={5}
        textAlignVertical={multiline ? 'top' : 'center'}
        type={'normal'}
        errorMessage={invalid_input_value}
        autoCapitalize={autoCapitalize ? 'sentences' : 'none'}
      />
    </View>
  );
};

export default SignUpInput;
