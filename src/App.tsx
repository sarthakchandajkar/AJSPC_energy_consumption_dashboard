import { useMemo, useState } from 'react';
import type { Page } from './types';
import Layout from './components/Layout';
import Overview from './components/dashboard/Overview';
import PlantMap from './components/plant-map/PlantMap';
import MillsPage from './components/mills/MillsPage';
import ProductAnalysis from './components/analytics/ProductAnalysis';
import AreaAnalysis from './components/analytics/AreaAnalysis';
import ProcessOrdersPage from './components/orders/ProcessOrdersPage';
import PowerFactorPage from './components/power/PowerFactorPage';
import ReportsPage from './components/reports/ReportsPage';

function App() {
  const [activePage, setActivePage] = useState<Page>('overview');

  const pageContent = useMemo(() => {
    switch (activePage) {
      case 'overview':
        return <Overview />;
      case 'plant-map':
        return <PlantMap />;
      case 'mills':
        return <MillsPage />;
      case 'product-analysis':
        return <ProductAnalysis />;
      case 'area-analysis':
        return <AreaAnalysis />;
      case 'process-orders':
        return <ProcessOrdersPage />;
      case 'power-factor':
        return <PowerFactorPage />;
      case 'reports':
        return <ReportsPage />;
      default:
        return <Overview />;
    }
  }, [activePage]);

  return <Layout activePage={activePage} onNavigate={setActivePage}>{pageContent}</Layout>;
}

export default App;
