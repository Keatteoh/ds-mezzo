import { definePreview } from '@storybook/react-vite'
import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import addonThemes, { withThemeByClassName } from '@storybook/addon-themes'
import addonPseudoStates from 'storybook-addon-pseudo-states'

import { ThemedDocsContainer } from './ThemedDocsContainer'
import '../src/index.css'
import './docs.css'

export default definePreview({
  addons: [addonA11y(), addonDocs(), addonThemes(), addonPseudoStates()],
  decorators: [
    // Light/dark toggle in the toolbar. shadcn's dark theme keys off the `dark` class.
    withThemeByClassName({
      themes: { light: '', dark: 'dark' },
      defaultTheme: 'light',
      parentSelector: 'html',
    }),
  ],
  parameters: {
    docs: { container: ThemedDocsContainer },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
})
