import React, {FunctionComponent, ReactNode, Ref, RefObject} from 'react';
import {
  TextInput,
  TextInputProps,
  type TextInputInstance,
  View,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import {Paragraph, ParagraphProps} from '@/components/shared/Paragraph';
import CustomImage from '@/components/shared/CustomImage';
import {Colors} from '@/constants/Colors';
import {validators as validationMethods} from '../../utils/validators';

export type InputValue = {value: string; [key: string]: any};

export const InputErrorMessage = ({
  errorMessage,
  errorParagraphProps,
}: {
  errorMessage?: string;
  errorParagraphProps?: ParagraphProps;
}) => {
  return (
    <View style={styles.errorContainer}>
      <CustomImage
        height={15}
        width={15}
        contentFit={'contain'}
        source={require('../../assets/icons/alert_circle.png')}
      />
      <Paragraph size={12} color={'red'} {...errorParagraphProps}>
        {errorMessage}
      </Paragraph>
    </View>
  );
};

type Props = {
  title?: string;
  onPressIcon?: () => void;
  Icon?: ReactNode;
  errorMessage?: string;
  type?: 'normal' | 'compact';
  ref?: RefObject<TextInputInstance | null>;
} & TextInputProps;

const CustomInput: React.FC<Props> = ({
  title,
  onPressIcon,
  Icon,
  ref,
  errorMessage,
  type = 'normal',
  style,
  ...other
}) => {
  const {value, onChangeText} = other;
  const isFocused = ref?.current?.isFocused();

  return (
    <View className={'gap-y-1.5'}>
      {title && (
        <Paragraph size={14} weight={'300'} color={'white'}>
          {title}
        </Paragraph>
      )}
      <View className={'flex-row justify-between items-center'}>
        <TextInput
          style={[
            type === 'normal' ? styles.normalInput : styles.compactInput,
            style,
            errorMessage ? styles.invalidValue : styles.validStyles,
            isFocused && styles.focusedStyles,
            other.multiline && styles.multilineInputStyle,
          ]}
          placeholderTextColor={Colors.mid}
          ref={ref}
          {...other}
        />

        {Icon && (
          <TouchableOpacity
            onPress={onPressIcon}
            className={'absolute right-0 h-full justify-center'}>
            {Icon}
          </TouchableOpacity>
        )}
      </View>
      {errorMessage && (
        <InputErrorMessage
          errorMessage={errorMessage}
        />
      )}
    </View>
  );
};

export default CustomInput;

const styles = StyleSheet.create({
  invalidValue: {
    backgroundColor: 'rgba(255,0,0,0.1)',
    borderColor: Colors.red,
  },
  normalInput: {
    borderBottomWidth: 1,
    borderColor: Colors.light,
    width: '100%',
    fontSize: 16,
    color: Colors.white,
    paddingVertical: 5,
    fontWeight: '400',
    lineHeight: 20,
  },
  compactInput: {
    borderColor: Colors.light,
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 16,
    color: Colors.white,
    fontWeight: '400',
    height: 38,
    width: '100%',
    fontSize: 16,
    marginTop: 3,
  },
  multilineInputStyle: {
    marginTop: 3,
    height: 186,
    paddingTop: 10,
    paddingBottom: 10,
  },
  validStyles: {
    borderColor: Colors.light,
  },
  focusedStyles: {
    borderColor: Colors.primary,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
});
