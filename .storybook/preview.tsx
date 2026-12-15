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
  // withThemeByClassName sets the class after the first render, so dark stories painted light
  // first and their colour transitions were still running when the a11y check measured them.
  // Setting it before render avoids both the flash and the false contrast failures.
  beforeEach: ({ globals }) => {
    document.documentElement.classList.toggle('dark', globals.theme === 'dark')
  },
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
