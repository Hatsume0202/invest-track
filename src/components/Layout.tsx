import { ReactNode } from 'react';
import TabBar, { Tab } from './TabBar';

interface LayoutProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (id: string) => void;
  children: ReactNode;
}

const Layout = ({ tabs, activeTab, onTabChange, children }: LayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-emerald-800 text-white shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
          {/* Logo area */}
          <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center font-bold text-sm">
            IT
          </div>
          <h1 className="text-lg font-semibold tracking-tight">Invest Track</h1>
        </div>
      </header>

      {/* Tab bar */}
      <TabBar tabs={tabs} activeTab={activeTab} onTabChange={onTabChange} />

      {/* Main content */}
      <main className="flex-1 max-w-5xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
};

export default Layout;
