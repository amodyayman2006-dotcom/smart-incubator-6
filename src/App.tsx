import { usePage } from './hooks/usePage';
import { AppShell } from './layouts/AppShell';
import Dashboard from './pages/Dashboard';
import Eggs from './pages/Eggs';
import Management from './pages/Management';
import Analytics from './pages/Analytics';
import Events from './pages/Events';
import Alerts from './pages/Alerts';
import Team from './pages/Team';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  const [page, go] = usePage();
  return (
    <AppShell page={page} go={go}>
      {page === 'dashboard' && <Dashboard go={go} />}
      {page === 'eggs' && <Eggs />}
      {page === 'management' && <Management />}
      {page === 'analytics' && <Analytics />}
      {page === 'events' && <Events />}
      {page === 'alerts' && <Alerts />}
      {page === 'team' && <Team />}
      {page === 'settings' && <SettingsPage />}
    </AppShell>
  );
}
