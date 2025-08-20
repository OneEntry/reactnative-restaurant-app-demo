import React, {useMemo} from 'react';
import {Paragraph, ParagraphProps} from '@/components/shared/Paragraph';

type Props = {
  price?: number;
  currency?: string;
} & ParagraphProps;

const Price: React.FC<Props> = ({price, currency, ...props}) => {
  const qualifiedPrice = useMemo(() => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
      currencyDisplay: 'symbol',
      notation: 'standard',
      currencySign: 'standard',
      useGrouping: true,
    }).format(Number(price));
  }, [price, currency]);
  return <Paragraph {...props}>{qualifiedPrice}</Paragraph>;
};

export default Price;
