import type { ComponentProps } from 'react';

/** Styles for the elements `src/content/journey/journey.mdx` uses. */
export const mdxComponents = {
  h1: (props: ComponentProps<'h1'>) => (
    <h1 className="mb-6 text-4xl font-bold" {...props} />
  ),
  h2: (props: ComponentProps<'h2'>) => (
    <h2 className="mt-8 mb-4 text-3xl font-semibold" {...props} />
  ),
  p: (props: ComponentProps<'p'>) => (
    <p className="text-muted-foreground mb-4 leading-7" {...props} />
  ),
  ul: (props: ComponentProps<'ul'>) => (
    <ul className="mb-4 ml-6 list-disc space-y-2" {...props} />
  ),
  li: (props: ComponentProps<'li'>) => (
    <li className="text-muted-foreground leading-7" {...props} />
  ),
};
