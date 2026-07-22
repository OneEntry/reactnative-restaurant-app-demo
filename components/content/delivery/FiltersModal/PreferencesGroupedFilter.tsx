import React, {useMemo} from 'react';
import {View} from 'react-native';
import {Paragraph} from '@/components/shared/Paragraph';
import Badge from '@/components/shared/Badge';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {addFilter, removeFilter} from '@/state/reducers/catalogParamsSlice';
import {useGetFilterByMarkerQuery} from '@/api';
import {IFilterParams} from 'oneentry/dist/products/productsInterfaces';

type Props = {
  marker: string;
  contentFilterMarker: string;
  blockTitle: string;
  attributeMarker: string;
};

type FilterNode = {
  title?: string;
  value?: unknown;
  type?: string;
  children?: FilterNode[];
  localizeInfos?: {title?: string};
};

const buildFilterParam = (attributeMarker: string, value: string): IFilterParams => ({
  attributeMarker,
  conditionMarker: 'in',
  conditionValue: value,
  title: '',
  isNested: false,
} as IFilterParams);

// Multi-select: each selected chip lives under its own key `${marker}:${value}` in the
// catalogParams filter map so `Object.values(filters)` yields one IFilterParams per selection.
const storageKey = (marker: string, value: string) => `${marker}:${value}`;

const PreferencesGroupedFilter: React.FC<Props> = ({
  marker,
  contentFilterMarker,
  blockTitle,
  attributeMarker,
}) => {
  const {data} = useGetFilterByMarkerQuery({marker: contentFilterMarker});
  const filters = useAppSelector(state => state.catalogParamsReducer.filters);
  const dispatch = useAppDispatch();

  const activeValues = useMemo(() => {
    const prefix = `${marker}:`;
    const active = new Set<string>();
    for (const key of Object.keys(filters)) {
      if (key.startsWith(prefix)) active.add(key.slice(prefix.length));
    }
    return active;
  }, [filters, marker]);

  const groups = useMemo(() => {
    const items = (data?.items as FilterNode[] | undefined) ?? [];
    return items
      .map(node => {
        const groupTitle = node.localizeInfos?.title ?? (typeof node.title === 'string' ? node.title : '');
        const children = node.children ?? [];
        if (children.length > 0) {
          return {
            key: String(node.value ?? groupTitle),
            title: groupTitle,
            options: children
              .filter(c => c.value != null)
              .map(c => ({
                title: c.localizeInfos?.title ?? (typeof c.title === 'string' ? c.title : String(c.value)),
                value: String(c.value),
              })),
          };
        }
        if (node.value == null) return null;
        return {
          key: String(node.value),
          title: '',
          options: [{
            title: node.localizeInfos?.title ?? (typeof node.title === 'string' ? node.title : String(node.value)),
            value: String(node.value),
          }],
        };
      })
      .filter((g): g is {key: string; title: string; options: {title: string; value: string}[]} => !!g && g.options.length > 0);
  }, [data]);

  const onToggle = (value: string) => {
    const key = storageKey(marker, value);
    if (activeValues.has(value)) {
      dispatch(removeFilter(key));
      return;
    }
    dispatch(addFilter({filter: buildFilterParam(attributeMarker, value), category: key}));
  };

  if (groups.length === 0) return null;

  return (
    <View className={'gap-4'}>
      <Paragraph size={16} weight={'500'} color={'primary'}>
        {blockTitle}
      </Paragraph>
      {groups.map(group => (
        <View key={group.key} className={'gap-2'}>
          {group.title ? (
            <Paragraph size={11} weight={'500'} color={'mid'} style={{letterSpacing: 1.5, textTransform: 'uppercase'}}>
              {group.title}
            </Paragraph>
          ) : null}
          <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 8}}>
            {group.options.map(option => (
              <Badge
                key={option.value}
                active={activeValues.has(option.value)}
                onPress={() => onToggle(option.value)}
                title={option.title}
                color={'white'}
                activeColor={'primary'}
              />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
};

export default PreferencesGroupedFilter;
