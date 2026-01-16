import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ThemeProvider } from './contexts/ThemeContext.jsx'
import { VariableProvider } from './contexts/VariableContext.jsx'

createRoot(document.getElementById('root')).render(

      <ThemeProvider>
        <VariableProvider>
          <App />
        </VariableProvider>
      </ThemeProvider>
)
