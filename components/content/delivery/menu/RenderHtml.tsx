import { Text, View, TextProps, ViewProps } from 'react-native';
import { parseDocument, ElementType } from 'htmlparser2';
import type { Document, Element, Text as HtmlText } from 'domhandler';
import React, { PureComponent, ReactNode } from 'react';
import {Paragraph} from '@/components/shared/Paragraph';

interface RenderHtmlProps {
  html: string;
}

type HtmlNode = Element | HtmlText | Document;

interface HtmlElement extends Element {
  name: string;
  children: HtmlNode[];
  type: typeof ElementType.Tag;
}

interface HtmlTextNode extends HtmlText {
  data: string;
  type: typeof ElementType.Text;
}

export default class RenderHtml extends PureComponent<RenderHtmlProps> {
  private readonly ignoredTags: readonly string[] = ['head'];
  private readonly textTags: readonly string[] = ['span', 'strong', 'em'];

  private renderTextNode(textNode: HtmlTextNode, index: number): ReactNode {
    return <Paragraph key={index}>{textNode.data}</Paragraph>;
  }

  private renderElement(element: HtmlElement, index: number): ReactNode {
    if (this.ignoredTags.includes(element.name)) {
      return null;
    }
    const Wrapper = (this.textTags.includes(element.name) ? Text : View) as React.ComponentType<any>;
    return (
      <Wrapper key={index} {...this.getElementProps(element)}>
        {element.children.map((c, i) => this.renderNode(c, i))}
      </Wrapper>
    );
  }

  private getElementProps(element: HtmlElement): Partial<TextProps & ViewProps> {
    // Add any additional props based on element attributes here
    return {};
  }

  private renderNode(node: HtmlNode, index: number): ReactNode {
    switch (node.type) {
      case ElementType.Text:
        return this.renderTextNode(node as HtmlTextNode, index);
      case ElementType.Tag:
        return this.renderElement(node as HtmlElement, index);
      default:
        return null;
    }
  }

  public render(): ReactNode {
    const document = parseDocument(this.props.html);
    return document.children.map((c, i) => this.renderNode(c as HtmlNode, i));
  }
}
