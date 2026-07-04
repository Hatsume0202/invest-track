import { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Portfolio from './components/Portfolio';
import Transactions from './components/Transactions';
import Analytics from './components/Analytics';
import { PortfolioProvider } from './context/PortfolioContext';

const tabs = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'analytics', label: 'Analytics' },
];

const tabComponents: Record<string, React.FC> = {
  dashboard: Dashboard,
  portfolio: Portfolio,
  transactions: Transactions,
  analytics: Analytics,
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
