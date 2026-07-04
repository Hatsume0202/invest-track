export interface Tab {
  id: string;
  label: string;
}

interface TabBarProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (id: string) => void;
}

const TabBar = ({ tabs, activeTab, onTabChange }: TabBarProps) => {
  return (
    <nav className="border-b border-gray-200 bg-white">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex overflow-x-auto scrollbar-hide -mb-px">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`
                  relative py-3 px-5 text-sm font-medium whitespace-nowrap
                  transition-colors duration-200
                  ${
                    isActive
                      ? 'text-emerald-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }
                `}
              >
                {tab.label}
                <span
                  className={`
                    absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600
                    transition-transform duration-200 ease-in-out
                    ${isActive ? 'scale-x-100' : 'scale-x-0'}
                  `}
                />
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default TabBar;
