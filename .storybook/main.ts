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
    // MCP server for coding agents at http://localhost:6006/mcp, while `npm run storybook` runs.
    // It also turns on the components manifest that its docs tools read. See the MCP Server page.
    "@storybook/addon-mcp",
    {
      // Raya Boustan's design kit: screen sizes, journey maps and accessibility tools.
      // Pinned to an exact version in package.json: it is experimental, so review each update.
      name: "storybook-design-kit",
      options: { products: { screenSizes: true, journey: true, accessibility: true } },
    }
  ],
  // Sidebar order: the four top-level pages, then the design kit's Journeys, then the components.
  "storySorts": [
    {
      order: ["Intro", "Foundation", "MCP Server", "Changelog", "Journeys", "Atoms", "Molecules", "Organisms", ["Overview", "*"], "Patterns", "Foundations"],
    },
  ],
  // The design kit hides these tabs; keep them, the play tests and fn() args report there.
  // sidebarOnboardingChecklist: hides the "Get started" card that Storybook 11 adds to the sidebar.
  "features": { "actions": true, "interactions": true, "sidebarOnboardingChecklist": false },
  "framework": "@storybook/react-vite"
});