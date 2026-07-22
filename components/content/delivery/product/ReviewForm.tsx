import React, {useState} from 'react';
import {Alert, TextInput, TouchableOpacity, View} from 'react-native';
import {Paragraph} from '@/components/shared/Paragraph';
import AppButton from '@/components/shared/AppButton';
import {usePostProductReviewMutation} from '@/api';
import {Colors} from '@/constants/Colors';
import CustomImage from '@/components/shared/CustomImage';

type Props = {
  productId: number;
  onDone?: () => void;
};

const RATINGS = [1, 2, 3, 4, 5];

const ReviewForm: React.FC<Props> = ({productId, onDone}) => {
  const [rating, setRating] = useState<number>(0);
  const [text, setText] = useState<string>('');
  const [postReview, {isLoading}] = usePostProductReviewMutation();

  const onSubmit = async () => {
    if (rating < 1) {
      Alert.alert('Please pick a rating');
      return;
    }
    try {
      await postReview({productId, rating, text: text.trim()}).unwrap();
      Alert.alert('Thanks!', 'Your review will appear after moderation.');
      setRating(0);
      setText('');
      onDone?.();
    } catch (e: any) {
      Alert.alert(e?.message ?? 'Failed to submit review');
    }
  };

  return (
    <View className={'gap-3 mt-2'}>
      <View className={'flex-row items-center gap-2'}>
        {RATINGS.map(n => (
          <TouchableOpacity key={n} onPress={() => setRating(n)}>
            <CustomImage
              width={24}
              height={24}
              contentFit={'contain'}
              color={n <= rating ? Colors.primary : Colors.mid}
              source={require('@/assets/icons/star.svg')}
            />
          </TouchableOpacity>
        ))}
        <Paragraph size={14} color={'light'}>
          {rating > 0 ? `${rating}/5` : ''}
        </Paragraph>
      </View>
      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        placeholder={'Share your experience'}
        placeholderTextColor={Colors.mid}
        style={{
          borderWidth: 1,
          borderColor: Colors.light,
          borderRadius: 6,
          padding: 10,
          minHeight: 80,
          color: Colors.white,
          textAlignVertical: 'top',
        }}
      />
      <AppButton title={'Submit review'} onPress={onSubmit} isLoading={isLoading} disabled={rating < 1} />
    </View>
  );
};

export default ReviewForm;
