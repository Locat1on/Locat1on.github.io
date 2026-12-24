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
      theme="light"
      visibleToasts={2}
      gap={8}
      toastOptions={{
        style: {
          background: '#EFEAE0',
          color: '#23201C',
          border: 'none',
          borderRadius: '10px',
          boxShadow: '0 12px 32px -12px rgba(35, 32, 28, 0.2)',
          padding: '10px 16px',
          fontSize: '13px',
          width: 'fit-content',
          maxWidth: 'calc(100vw - 32px)',
        },
        descriptionClassName: 'text-[#6D665D]',
      }}
    />
  </React.StrictMode>,
)
