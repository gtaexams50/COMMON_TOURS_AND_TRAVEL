import { useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AppProviders } from './app/providers.jsx';
import { AppRouter } from './app/router.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <AppProviders>
      <BrowserRouter>
        <ScrollToTop />
        <AppRouter />
      </BrowserRouter>
    </AppProviders>
  );
}
