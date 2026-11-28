import { SiteDataProvider } from './lib/siteData';
import { ToastProvider } from './lib/toast';
import { SitePage } from './components/SitePage';
import { AdminApp } from './admin/AdminApp';

export default function App() {
  const path = window.location.pathname;

  // Painel administrativo
  if (path.startsWith('/admin')) {
    return (
      <ToastProvider>
        <AdminApp />
      </ToastProvider>
    );
  }

  // Site público
  return (
    <ToastProvider>
      <SiteDataProvider>
        <SitePage />
      </SiteDataProvider>
    </ToastProvider>
  );
}
