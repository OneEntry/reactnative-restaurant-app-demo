import React, {useState} from 'react';
import {Pressable, View} from 'react-native';
import {useGetPageByIdQuery} from '@/api';
import CustomImage from '@/components/shared/CustomImage';
import {layoutWidth} from '@/constants/sizes';
import {Paragraph} from '@/components/shared/Paragraph';
import Markdown from 'react-native-markdown-display';
import {getImageDownloadLink, getStringAttr} from '@/utils/attrs';

type MdDescriptionItem = {mdValue?: string; plainValue?: string; htmlValue?: string};

type Props = {
  id: number;
}

const BlogCard: React.FC<Props> = ({id}) => {
  const {data, isLoading, error} = useGetPageByIdQuery({id});
  const [expanded, setExpanded] = useState<boolean>(false);
  const description = data?.attributeValues?.description?.value as MdDescriptionItem[] | undefined;

  return(
    <View style={{width: layoutWidth}} className={'justify-center items-stretch'}>
      <Pressable onPress={() => setExpanded(!expanded)}>
        <CustomImage contentFit={'cover'} width={layoutWidth} height={145} source={getImageDownloadLink(data, 'banner')} />
      </Pressable>
      {expanded && (
        <View className={'mt-5'}>
          <Paragraph size={18} weight={'500'} color={'white'}>{getStringAttr(data, 'title')}</Paragraph>
          <Markdown
            style={{
              body: { backgroundColor: 'transparent', color: 'white', padding: 10 },
              heading1: { fontSize: 24 },
              paragraph: { fontSize: 16 }
            }}
          >
            {description?.[0]?.mdValue ?? ''}
          </Markdown>

        </View>
      )}
    </View>
  );
};

export default BlogCard;
