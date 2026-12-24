import '@fontsource-variable/rubik'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource-variable/source-serif-4/opsz.css'
import '@fontsource-variable/frank-ruhl-libre'
import './styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { ContentProvider, loadContent } from './core/content'
import { I18nProvider } from './core/i18n'
import { SessionProvider } from './core/session'
import { ProgressProvider } from './core/progress'
import { MOVED } from './modules/registry'
import { EditorProvider } from './ui/Editor'

const moved = MOVED[location.pathname.replace(/\/+$/, '')]
if (moved) history.replaceState(null, '', moved)

const start = await loadContent()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <SessionProvider>
        <ProgressProvider>
          <ContentProvider start={start}>
            <EditorProvider>
              <App />
            </EditorProvider>
          </ContentProvider>
        </ProgressProvider>
      </SessionProvider>
    </I18nProvider>
  </StrictMode>,
)
