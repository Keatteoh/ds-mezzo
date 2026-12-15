import { defineMain } from '@storybook/react-vite/node';
import remarkGfm from 'remark-gfm';

export default defineMain({
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@storybook/addon-a11y",
    {
      // GitHub-flavoured Markdown, so the tables in the MDX docs pages render.
      name: "@storybook/addon-docs",
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
    "@storybook/addon-themes",
    "storybook-addon-pseudo-states",
    {
      // Raya Boustan's design kit: screen sizes, journey maps and accessibility tools.
      // Pinned to an exact version in package.json: it is experimental, so review each update.
      name: "storybook-design-kit",
      options: { products: { screenSizes: true, journey: true, accessibility: true } },
    }
  ],
  // The design kit hides these tabs; keep them, the play tests and fn() args report there.
  "features": { "actions": true, "interactions": true },
  "framework": "@storybook/react-vite"
});