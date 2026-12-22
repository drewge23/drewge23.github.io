import '@fontsource-variable/rubik'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource-variable/source-serif-4/opsz.css'
import './styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { ContentProvider, loadContent } from './core/content'
import { I18nProvider } from './core/i18n'
import { SessionProvider } from './core/session'
import { XpProvider } from './core/xp'
import { CursorProvider } from './ui/cursors'
import { EditorProvider } from './ui/Editor'

const start = await loadContent()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <SessionProvider>
        <XpProvider>
          <CursorProvider>
            <ContentProvider start={start}>
              <EditorProvider>
                <App />
              </EditorProvider>
            </ContentProvider>
          </CursorProvider>
        </XpProvider>
      </SessionProvider>
    </I18nProvider>
  </StrictMode>,
)
