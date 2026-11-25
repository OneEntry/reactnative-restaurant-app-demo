import React from 'react';
import {Pressable, TextInput, type TextInputInstance, View} from 'react-native';
import CustomImage from '@/components/shared/CustomImage';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {Colors} from '@/constants/Colors';
import {setSearch} from '@/state/reducers/catalogParamsSlice';

type Props = {};

const Search: React.FC<Props> = ({}) => {
  const {search_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );
  const inputRef = React.useRef<TextInputInstance>(null);
  const dispatch = useAppDispatch();
  const search = useAppSelector(state => state.catalogParamsReducer.search);

  return (
    <View
      className={
        'flex-row flex-1 h-[35px] bg-muted rounded-xs items-center px-2'
      }>
      <TextInput
        ref={inputRef}
        value={search}
        placeholderTextColor={Colors.mid}
        className={'flex-1 text-[16px] text-light'}
        placeholder={search_text}
        onChangeText={(text) => dispatch(setSearch(text))}
      />
      <Pressable onPress={() => {
        inputRef?.current?.blur()
      }}>
        <CustomImage
          width={16}
          height={16}
          source={require('../../../../assets/icons/search.svg')}
        />
      </Pressable>
    </View>
  );
};

export default Search;
