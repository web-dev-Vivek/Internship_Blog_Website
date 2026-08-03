import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ClerkProvider } from '@clerk/clerk-react'
import './index.css'
import App from './App.jsx'

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

if (!PUBLISHABLE_KEY) {
  throw new Error("Missing Publishable Key. Please set VITE_CLERK_PUBLISHABLE_KEY in your Frontend/.env file.")
}

const clerkAppearance = {
  layout: {
    socialButtonsPlacement: "bottom",
    socialButtonsVariant: "iconButton",
  },
  variables: {
    colorPrimary: '#000000',
    colorText: '#000000',
    colorBackground: '#ffffff',
    colorInputBackground: '#ffffff',
    colorInputText: '#000000',
    borderRadius: '0px',
  },
  elements: {
    card: 'border-2 border-black shadow-[6px_6px_0px_rgba(0,0,0,1)] rounded-none bg-white',
    formButtonPrimary: 'bg-black text-white hover:bg-zinc-850 border-2 border-black rounded-none shadow-[2px_2px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_rgba(0,0,0,1)] transition-all',
    formFieldInput: 'border-2 border-black rounded-none focus:ring-0 focus:border-black bg-white text-black',
    footerActionLink: 'text-black hover:text-zinc-700 underline font-bold',
    socialButtonsBlockButton: 'border-2 border-black rounded-none shadow-[2px_2px_0px_rgba(0,0,0,1)] text-black hover:bg-zinc-50',
    dividerLine: 'bg-black',
    dividerText: 'text-black font-bold',
    formFieldLabel: 'text-xs font-bold uppercase tracking-wider text-black',
    headerTitle: 'font-extrabold text-2xl tracking-tight text-black',
    headerSubtitle: 'text-zinc-650',
  }
};

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ClerkProvider publishableKey={PUBLISHABLE_KEY} afterSignOutUrl="/" appearance={clerkAppearance}>
      <App />
    </ClerkProvider>
  </StrictMode>,
)
