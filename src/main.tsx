import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import '@fontsource-variable/inter'
import '@fontsource-variable/manrope'
import './styles/index.css'
import { App } from './app/app'
import { PreferencesProvider } from './shared/preferences/preferences'
import { NotificationProvider } from './shared/ui/notifications'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
})

const container = document.getElementById('root')
if (!container) throw new Error('React root element is missing')

createRoot(container).render(
  <StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <PreferencesProvider>
          <NotificationProvider><App /></NotificationProvider>
        </PreferencesProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>,
)
