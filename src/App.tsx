import { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Portfolio from './components/Portfolio';
import Charts from './components/Charts';
import { PortfolioProvider } from './context/PortfolioContext';

const tabs = [
  { id: 'dashboard', label: '仪表盘' },
  { id: 'portfolio', label: '持仓' },
  { id: 'charts', label: '图表' },
];

const tabComponents: Record<string, React.FC> = {
  dashboard: Dashboard,
  portfolio: Portfolio,
  charts: Charts,
};

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const ActiveComponent = tabComponents[activeTab];

  return (
    <PortfolioProvider>
      <Layout tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab}>
        <div
          key={activeTab}
          className="animate-fadeIn"
        >
          <ActiveComponent />
        </div>
      </Layout>
    </PortfolioProvider>
  );
}

export default App;
