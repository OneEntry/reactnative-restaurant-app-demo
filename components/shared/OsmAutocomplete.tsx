import React, {useState, useEffect} from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import {Colors} from '@/constants/Colors';
import CustomImage from '@/components/shared/CustomImage';
import {useAppSelector} from '@/state/hooks';
import {Paragraph} from '@/components/shared/Paragraph';

type Place = {
  display_name: string;
  lat: string;
  lon: string;
};

type Props = {
  onSelect: (place: Place) => void;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  type?: 'normal' | 'compact';
  initialValue?: string;
  showTitle?: boolean;
};

export const OsmAutocomplete = ({
  onSelect,
  onChangeText,
  placeholder = 'Search for a place',
  type = 'compact',
  initialValue,
  showTitle = true,
}: Props) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [debounceTimeout, setDebounceTimeout] = useState<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const {address_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );

  useEffect(() => {
    if (query.length < 3) {
      setResults([]);
      return;
    }

    if (debounceTimeout) clearTimeout(debounceTimeout);

    const timeout = setTimeout(() => {
      setLoading(true);
      fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=5`,
      )
        .then(res => res.json())
        .then(data => setResults(data))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 500);

    setDebounceTimeout(timeout);
  }, [query]);

  useEffect(() => {
    if (initialValue) {
      setQuery(initialValue);
    }
  }, [initialValue]);

  const handleSelect = (place: Place) => {
    setQuery(place.display_name);
    setResults([]);
    onSelect(place);
    onChangeText?.(place.display_name);
  };

  const handleChangeText = (text: string) => {
    setQuery(text);
    onChangeText?.(text);
  };

  return (
    <View style={styles.container}>
      {type === 'compact' && showTitle && (
        <View className={'flex-row items-center gap-2 mb-3'}>
          <CustomImage
            width={20}
            height={20}
            source={require('../../assets/icons/location.svg')}
          />
          <Paragraph color={'white'} size={16} weight={'500'}>
            {address_text}
          </Paragraph>
        </View>
      )}
      {type === 'normal' && showTitle && (
        <View className={'flex-row items-center gap-2 mb-3'}>
          <Paragraph color={'light'} size={14} weight={'400'}>
            {address_text}
          </Paragraph>
        </View>
      )}
      <TextInput
        value={query}
        onChangeText={handleChangeText}
        placeholder={placeholder}
        style={ type === 'normal' ? styles.normal : styles.input}
        placeholderTextColor={Colors.mid}
      />
      {loading && <ActivityIndicator size="small" style={styles.loader} />}
      {/* Render suggestions as a plain View (max ~5 items) — using FlatList
          triggered the "VirtualizedLists inside ScrollView" warning when the
          autocomplete sat inside a BottomSheetScrollView (profile / address). */}
      <View style={styles.list}>
        {results.map((item, index) => {
          if (query === item.display_name) return null;
          return (
            <TouchableOpacity
              key={index.toString()}
              onPress={() => handleSelect(item)}
              style={styles.item}>
              <Text>{item.display_name}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {width: '100%'},
  input: {
    borderWidth: 1,
    borderColor: Colors.light,
    color: Colors.light,
    padding: 10,
    borderRadius: 6,
    fontSize: 16,
    height: 40,
  },
  normal: {
    borderBottomWidth: 1,
    borderColor: Colors.light,
    color: Colors.light,
    paddingVertical: 10,
    borderRadius: 6,
    fontSize: 16,
    height: 40,
  },
  loader: {marginVertical: 10},
  list: {marginTop: 5, maxHeight: 150, backgroundColor: '#fff'},
  item: {
    padding: 10,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
});
