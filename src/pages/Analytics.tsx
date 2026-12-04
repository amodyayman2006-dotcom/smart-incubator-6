import { Activity, Droplets, HeartPulse, Percent } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useSim } from '../hooks/useSim';
import { Card, PageTitle } from '../components/ui';
import { HumChart, PerfChart, ProgressDonut, TempChart } from '../components/Charts';

export default function Analytics() {
  const { t } = useApp();
  const { history, params: p, sim } = useSim();
  return (
    <div>
      <PageTitle title={t('an.title')} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={t('an.temp')} icon={<Activity size={16} />} className="lg:col-span-2"><TempChart data={history} p={p} height={340} /></Card>
        <Card title={t('an.hum')} icon={<Droplets size={16} />}><HumChart data={history} p={p} height={260} /></Card>
        <Card title={t('an.progress')} icon={<Percent size={16} />}><ProgressDonut sim={sim} height={260} /></Card>
        <Card title={t('an.perf')} icon={<HeartPulse size={16} />} className="lg:col-span-2"><PerfChart data={history} height={240} /></Card>
      </div>
    </div>
  );
}
