import { lazy, Suspense, useEffect, useState } from 'react';
import { Route, Switch, useLocation } from 'wouter';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { Header } from './components/layout/Header';
import { MobileDrawer } from './components/layout/MobileDrawer';
import { Footer } from './components/layout/Footer';
import { CustomCursor } from './components/ui/CustomCursor';
import { HomePage } from './pages/HomePage';
import { ProjectCaseStudy } from './pages/ProjectCaseStudy';
import { NotFoundPage } from './pages/NotFoundPage';
import { initSmoothScroll } from './lib/scroll';
import { EASE_EDITORIAL } from './lib/sceneState';

const TerminalOverlay = lazy(() => import('./components/ui/TerminalOverlay'));

export function App() {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [exploring, setExploring] = useState(false);
  const [exploreSignal, setExploreSignal] = useState(0);

  // Desktop-only Lenis smooth scrolling synced to GSAP ticker
  useEffect(() => {
    const cleanup = initSmoothScroll();
    return cleanup;
  }, []);

  // Close drawer and exit explore mode on route change
  useEffect(() => {
    setMenuOpen(false);
    setExploring(false);
  }, [location]);

  // Global keyboard shortcuts: "/" toggles terminal, "M" toggles tactical pause map
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (exploring) return;
      const target = e.target as HTMLElement | null;
      const inInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (inInput || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '/' || e.key === '~') {
        e.preventDefault();
        setTerminalOpen((prev) => !prev);
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        setMenuOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [exploring]);

  return (
    <div className="bg-grain relative min-h-[100svh] bg-void text-ink-primary">
      <CustomCursor />

      <Header
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((prev) => !prev)}
        onStartExplore={() => setExploreSignal((n) => n + 1)}
        hidden={exploring}
      />

      <MobileDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onOpenTerminal={() => setTerminalOpen(true)}
        onStartExplore={() => setExploreSignal((n) => n + 1)}
      />

      <main id="main-content">
        <AnimatePresence mode="wait">
          <m.div
            key={location}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
          >
            <Switch location={location}>
              <Route path="/">{() => <HomePage exploreSignal={exploreSignal} onExploreChange={setExploring} />}</Route>
              <Route path="/work/:slug" component={ProjectCaseStudy} />
              <Route>{() => <NotFoundPage />}</Route>
            </Switch>
          </m.div>
        </AnimatePresence>
      </main>

      <Footer onOpenTerminal={() => setTerminalOpen(true)} />

      <Suspense fallback={null}>
        {terminalOpen && (
          <TerminalOverlay
            open={terminalOpen}
            onClose={() => setTerminalOpen(false)}
          />
        )}
      </Suspense>
    </div>
  );
}

export default App;
