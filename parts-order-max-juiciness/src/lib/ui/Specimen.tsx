import type { ReactNode } from 'react';
import type { AntiPatternCategory } from './lab/types';

export function Specimen({
  category,
  name,
  harm,
  children,
  className = '',
  as: Tag = 'div',
}: {
  category: AntiPatternCategory;
  name: string;
  harm: string;
  children: ReactNode;
  className?: string;
  as?: 'div' | 'span' | 'section' | 'footer' | 'header';
}) {
  return (
    <Tag className={className} data-specimen={`${category}|${name}|${harm}`}>
      {children}
    </Tag>
  );
}

export function specimenAttr(category: AntiPatternCategory, name: string, harm: string) {
  return { 'data-specimen': `${category}|${name}|${harm}` };
}
