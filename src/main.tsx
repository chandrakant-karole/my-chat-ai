import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import ChatUI from './ChatUI'
// import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* <App /> */}
    <ChatUI isOpen={true} onOpenChange={() => { }} />
  </StrictMode>,
)
