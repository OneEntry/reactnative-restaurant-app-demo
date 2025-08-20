import {
  Pressable,
  StyleProp,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import CustomImage from '@/components/shared/CustomImage';
import {Paragraph} from '@/components/shared/Paragraph';
import {Colors} from '@/constants/Colors';

type Props = {
  count: number;
  style?: StyleProp<ViewStyle>;
  isZeroValue?: boolean;
  onEdit: (value: number, operator: '+' | '-') => void;
};
export const Counter = ({count, onEdit, style, isZeroValue = false}: Props) => {
  return (
    <Pressable style={[styles.container, style]}>
      <TouchableOpacity
        disabled={!isZeroValue ? count < 2 : count < 1}
        onPress={async () => {
          if (!isZeroValue ? count > 1 : count > 0) {
            onEdit(count - 1, '-');
          }
        }}
        hitSlop={24}>
        <CustomImage
          contentFit={'contain'}
          width={10}
          height={15}
          source={require('@/assets/icons/minus.svg')}
        />
      </TouchableOpacity>
      <Paragraph size={16} numberOfLines={1} weight="bold">
        {count}
      </Paragraph>
      <TouchableOpacity
        onPress={async () => {
          onEdit(count + 1, '+');
        }}
        hitSlop={24}>
        <CustomImage
          contentFit={'contain'}
          width={10}
          height={15}
          source={require('@/assets/icons/plus.svg')}
        />
      </TouchableOpacity>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    borderRadius: 5,
    borderWidth: 1,
    height: 70,
    width: 35,
    zIndex: 1001,
    borderColor: Colors.white,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
});
