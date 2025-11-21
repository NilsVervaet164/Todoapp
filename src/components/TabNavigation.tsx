import { useStore } from '../lib/store';
import { CheckSquare, FolderKanban, Tag, BarChart3 } from 'lucide-react';

const TabNavigation = () => {
  const { selectedTab, setSelectedTab } = useStore();

  const tabs = [
    { id: 'tasks' as const, label: 'Tâches', icon: CheckSquare },
    { id: 'projects' as const, label: 'Projets', icon: FolderKanban },
    { id: 'types' as const, label: 'Types', icon: Tag },
    { id: 'stats' as const, label: 'Statistiques', icon: BarChart3 },
  ];

  return (
    <div className="bg-white rounded-card shadow-card overflow-x-auto">
      <nav className="flex border-b border-gray-200">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id)}
              className={
                selectedTab === tab.id
                  ? 'tab-button-active flex items-center gap-2 whitespace-nowrap'
                  : 'tab-button flex items-center gap-2 whitespace-nowrap'
              }
            >
              <Icon className="w-5 h-5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default TabNavigation;
