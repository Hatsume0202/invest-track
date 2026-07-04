import { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Portfolio from './components/Portfolio';
import Transactions from './components/Transactions';
import Analytics from './components/Analytics';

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
    <Layout tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab}>
      <div
        key={activeTab}
        className="transition-opacity duration-200 ease-in-out animate-fadeIn"
      >
        <ActiveComponent />
      </div>
    </Layout>
  );
}

export default App;
