import { useEffect, useState, type PropsWithChildren } from 'react'
import { DocsContainer, type DocsContainerProps } from '@storybook/addon-docs/blocks'
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events'
import { themes } from 'storybook/theming'

type GlobalsEvent = { globals: { theme?: string } }

/** Docs pages with the colors of the light/dark toggle, which otherwise only reaches stories. */
export function ThemedDocsContainer(props: PropsWithChildren<DocsContainerProps>) {
  const { channel } = props.context
  const [theme, setTheme] = useState(() => {
    const [event] = (channel.last(GLOBALS_UPDATED) ?? channel.last(SET_GLOBALS) ?? []) as GlobalsEvent[]
    return event?.globals.theme
  })

  useEffect(() => {
    const update = ({ globals }: GlobalsEvent) => setTheme(globals.theme)
    channel.on(GLOBALS_UPDATED, update)
    return () => channel.off(GLOBALS_UPDATED, update)
  }, [channel])

  // Unattached docs pages run no story, so no beforeEach sets the class their tokens read.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  return <DocsContainer {...props} theme={theme === 'dark' ? themes.dark : themes.light} />
}
