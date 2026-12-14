import { addons } from 'storybook/manager-api'
import { themes } from 'storybook/theming/create'

addons.setConfig({
  // themes.normal follows the system's light or dark setting.
  theme: { ...themes.normal, brandTitle: 'DS Mezzo' },
})
