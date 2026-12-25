import React from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'sonner'
import './styles/index.css'
import { App } from './App'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="top-center"
      theme="dark"
      visibleToasts={2}
      gap={8}
      toastOptions={{
        style: {
          background: '#101D38',
          color: '#F3F7FA',
          border: '1px solid rgba(229, 197, 141, 0.32)',
          borderRadius: '10px',
          boxShadow: '0 14px 36px -12px rgba(4, 10, 24, 0.65)',
          padding: '10px 16px',
          fontFamily: 'var(--winter-font)',
          fontSize: '14px',
          width: 'fit-content',
          maxWidth: 'calc(100vw - 32px)',
        },
        descriptionClassName: 'text-[#B9CBE0]',
      }}
    />
  </React.StrictMode>,
)
