import { useEffect } from 'react';
import { useStore } from './lib/store';
import { supabase } from './lib/supabase';
import { Task, Project, Type } from './types';
import TabNavigation from './components/TabNavigation';
import TasksTab from './components/TasksTab';
import ProjectsTab from './components/ProjectsTab';
import TypesTab from './components/TypesTab';
import StatsTab from './components/StatsTab';
import { CheckSquare } from 'lucide-react';

function App() {
  const { selectedTab, setTasks, setProjects, setTypes } = useStore();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Load types
      const { data: typesData, error: typesError } = await supabase
        .from('types')
        .select('*')
        .order('nom');

      if (typesError) throw typesError;
      setTypes(typesData as Type[]);

      // Load projects
      const { data: projectsData, error: projectsError } = await supabase
        .from('projets')
        .select('*')
        .order('nom');

      if (projectsError) throw projectsError;
      setProjects(projectsData as Project[]);

      // Load tasks with relations
      const { data: tasksData, error: tasksError } = await supabase
        .from('tasks')
        .select(`
          *,
          type:types(id, nom),
          projet:projets(id, nom, couleur)
        `)
        .order('created_at', { ascending: false });

      if (tasksError) throw tasksError;
      setTasks(tasksData as Task[]);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  return (
    <div className="min-h-screen pb-8">
      <header className="bg-white shadow-md mb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <CheckSquare className="w-8 h-8 text-lavender-500" />
            <h1 className="text-3xl font-bold text-gray-900">
              Gestionnaire de Tâches
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <TabNavigation />

        <div className="mt-8">
          {selectedTab === 'tasks' && <TasksTab />}
          {selectedTab === 'projects' && <ProjectsTab />}
          {selectedTab === 'types' && <TypesTab />}
          {selectedTab === 'stats' && <StatsTab />}
        </div>
      </main>
    </div>
  );
}

export default App;
