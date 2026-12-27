import { Moon, Sun } from 'lucide-react'
import { HashRouter, Link, MemoryRouter, Route, Routes } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/lib/theme'
import { Home } from '@/pages/Home'
import { StockPage } from '@/pages/StockPage'

// HashRouter so the app works on any static host without server rewrites.
// The preview build (VITE_PREVIEW=1) uses MemoryRouter, because the preview page's
// frame keeps its own URL. Swap for BrowserRouter once hosting supports SPA rewrites.
const Router = import.meta.env.VITE_PREVIEW ? MemoryRouter : HashRouter

export default function App() {
  const { theme, toggle } = useTheme()
  return (
    <Router>
      <div className="flex min-h-dvh flex-col">
        <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
          <div className="mx-auto flex max-w-2xl items-center justify-between px-4">
            <Link to="/" className="flex min-h-12 items-center text-base font-semibold">
              Stock Research
            </Link>
            <Button variant="ghost" size="icon" onClick={toggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
          </div>
        </header>
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/stock/:ticker" element={<StockPage />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        <footer className="border-t">
          <p className="mx-auto max-w-2xl px-4 py-4 text-xs text-muted-foreground">
            Educational research only. Not investment advice. Scenarios are illustrative, not predictions.
          </p>
        </footer>
      </div>
    </Router>
  )
}
