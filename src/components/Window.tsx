import type { ReactNode } from 'react';

type Props = {
  name: string;
  className: string;
  /** How far the window drifts while scrolling. Higher feels closer. */
  depth?: number;
  headingLevel?: 'h3' | 'p';
  children: ReactNode;
};

/** A desktop-style window. The work section stacks these like open tabs. */
export default function Window({ name, className, depth = 0, headingLevel: Heading = 'h3', children }: Props) {
  return (
    <article className={`window ${className}`} data-depth={depth}>
      <Heading className="window-bar">{name}</Heading>
      {children}
    </article>
  );
}
