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
          border: '1px solid #DDD5C7',
          borderRadius: '3px',
          boxShadow: 'none',
          fontSize: '13px',
          width: 'fit-content',
          maxWidth: 'calc(100vw - 32px)',
        },
        descriptionClassName: 'text-[#6D665D]',
      }}
    />
  </React.StrictMode>,
)
