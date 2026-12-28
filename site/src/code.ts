import type { StarlightExpressiveCodeOptions } from '@astrojs/starlight/expressive-code'

const GROUND = '#0b0a18'
const TEXT = '#e2e1f3'
const QUIET = '#a5a3cc'

/**
 * Look of the code: the near black of the blocks to copy of the home page, by day and by night, and
 * the colors of its charts. Nothing around it: no frame, no tab, the name of the file alone.
 */
export const code: StarlightExpressiveCodeOptions = {
  themes: [
    {
      name: 'abscisse',
      type: 'dark',
      colors: { 'editor.background': GROUND, 'editor.foreground': TEXT },
      tokenColors: [
        { scope: ['punctuation', 'comment', 'meta.brace'], settings: { foreground: QUIET } },
        { scope: ['string', 'punctuation.definition.string'], settings: { foreground: '#f0a8a7' } },
        { scope: ['constant.numeric'], settings: { foreground: '#f3d457' } },
        {
          scope: ['keyword.control', 'storage', 'entity.name.tag', 'entity.name.function'],
          settings: { foreground: '#83b4f0' },
        },
        {
          scope: ['entity.other.attribute-name', 'entity.name.type', 'support.type.primitive'],
          settings: { foreground: '#a2d9d9' },
        },
      ],
    },
  ],
  useStarlightDarkModeSwitch: false,
  useStarlightUiThemeColors: false,
  // A line too long for the screen goes on below: no code scrolls sideways.
  defaultProps: { wrap: true },
  styleOverrides: {
    borderWidth: '0px',
    borderRadius: '0.625rem',
    codeFontSize: '0.875rem',
    codeLineHeight: '1.7',
    codePaddingBlock: '1.125rem',
    codePaddingInline: '1.25rem',
    uiFontSize: '0.8125rem',
    uiPaddingBlock: '0.875rem',
    uiPaddingInline: '1.25rem',
    frames: {
      frameBoxShadowCssValue: 'none',
      editorTabBarBackground: GROUND,
      editorTabBarBorderColor: 'transparent',
      editorTabBarBorderBottomColor: 'transparent',
      editorActiveTabBackground: GROUND,
      editorActiveTabForeground: QUIET,
      editorActiveTabBorderColor: 'transparent',
      editorActiveTabIndicatorTopColor: 'transparent',
      editorActiveTabIndicatorBottomColor: 'transparent',
      inlineButtonBorderOpacity: '0',
      inlineButtonForeground: TEXT,
    },
    textMarkers: {
      markBackground: '#649ee44d',
      markBorderColor: 'transparent',
      inlineMarkerBorderWidth: '0px',
    },
  },
}
