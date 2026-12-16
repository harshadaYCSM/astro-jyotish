import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { CssBaseline, ThemeProvider, createTheme } from './ui'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#5c3d2e' },
    secondary: { main: '#c45c26' },
    background: { default: '#f4eee4', paper: '#fffdf8' },
  },
  typography: {
    fontFamily: 'Georgia, "Segoe UI", Roboto, serif',
    h4: { fontWeight: 600 },
  },
  shape: { borderRadius: 10 },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </StrictMode>,
)
