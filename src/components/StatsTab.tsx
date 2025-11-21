import { useMemo } from 'react';
import { useStore } from '../lib/store';
import { CheckSquare, TrendingUp, Calendar, Clock } from 'lucide-react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  startOfToday,
  startOfMonth,
  startOfYear,
  isAfter,
  parseISO,
} from 'date-fns';

const COLORS = ['#8b5cf6', '#f97316', '#14b8a6', '#0ea5e9', '#f43f5e'];

const StatsTab = () => {
  const { tasks, types, projects } = useStore();

  const stats = useMemo(() => {
    const now = new Date();
    const todayStart = startOfToday();
    const monthStart = startOfMonth(now);
    const yearStart = startOfYear(now);

    const activeTasks = tasks.filter((task) => !task.completed).length;
    const completedToday = tasks.filter(
      (task) =>
        task.completed &&
        task.completed_at &&
        isAfter(parseISO(task.completed_at), todayStart)
    ).length;
    const completedThisMonth = tasks.filter(
      (task) =>
        task.completed &&
        task.completed_at &&
        isAfter(parseISO(task.completed_at), monthStart)
    ).length;
    const completedThisYear = tasks.filter(
      (task) =>
        task.completed &&
        task.completed_at &&
        isAfter(parseISO(task.completed_at), yearStart)
    ).length;

    return {
      activeTasks,
      completedToday,
      completedThisMonth,
      completedThisYear,
    };
  }, [tasks]);

  // Tasks by type
  const tasksByType = useMemo(() => {
    const typeMap = new Map<string, number>();

    tasks.forEach((task) => {
      const typeName = task.type?.nom || 'Sans type';
      typeMap.set(typeName, (typeMap.get(typeName) || 0) + 1);
    });

    return Array.from(typeMap.entries()).map(([name, value]) => ({
      name,
      value,
    }));
  }, [tasks, types]);

  // Tasks by project
  const tasksByProject = useMemo(() => {
    const projectMap = new Map<string, number>();

    tasks.forEach((task) => {
      const projectName = task.projet?.nom || 'Sans projet';
      projectMap.set(projectName, (projectMap.get(projectName) || 0) + 1);
    });

    return Array.from(projectMap.entries())
      .map(([name, value]) => ({
        name,
        value,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10); // Top 10 projects
  }, [tasks, projects]);

  // Completion rate
  const completionRate = useMemo(() => {
    const total = tasks.length;
    if (total === 0) return 0;
    const completed = tasks.filter((task) => task.completed).length;
    return Math.round((completed / total) * 100);
  }, [tasks]);

  // Task status distribution
  const statusData = useMemo(() => {
    const completed = tasks.filter((task) => task.completed).length;
    const active = tasks.length - completed;
    return [
      { name: 'Actives', value: active },
      { name: 'Terminées', value: completed },
    ];
  }, [tasks]);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Statistiques</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="p-3 bg-lavender-100 rounded-lg">
              <CheckSquare className="w-6 h-6 text-lavender-600" />
            </div>
            <span className="text-3xl font-bold text-gray-900">
              {stats.activeTasks}
            </span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Tâches actives</h3>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="p-3 bg-mint-100 rounded-lg">
              <Clock className="w-6 h-6 text-mint-600" />
            </div>
            <span className="text-3xl font-bold text-gray-900">
              {stats.completedToday}
            </span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">
            Complétées aujourd'hui
          </h3>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="p-3 bg-peach-100 rounded-lg">
              <Calendar className="w-6 h-6 text-peach-600" />
            </div>
            <span className="text-3xl font-bold text-gray-900">
              {stats.completedThisMonth}
            </span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">
            Complétées ce mois
          </h3>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="p-3 bg-sky-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-sky-600" />
            </div>
            <span className="text-3xl font-bold text-gray-900">
              {stats.completedThisYear}
            </span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">
            Complétées cette année
          </h3>
        </div>
      </div>

      {/* Completion Rate */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Taux d'achèvement global
        </h3>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className="h-4 rounded-full bg-gradient-to-r from-lavender-400 to-lavender-600 transition-all"
                style={{ width: `${completionRate}%` }}
              />
            </div>
          </div>
          <span className="text-2xl font-bold text-gray-900">
            {completionRate}%
          </span>
        </div>
        <p className="text-sm text-gray-600 mt-2">
          {tasks.filter((t) => t.completed).length} tâches terminées sur{' '}
          {tasks.length} au total
        </p>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tasks by Status */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Répartition des tâches
          </h3>
          {statusData.some((d) => d.value > 0) ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-500">
              Aucune donnée disponible
            </div>
          )}
        </div>

        {/* Tasks by Type */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Tâches par type
          </h3>
          {tasksByType.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={tasksByType}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-500">
              Aucune donnée disponible
            </div>
          )}
        </div>

        {/* Tasks by Project */}
        <div className="card p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Top 10 des projets
          </h3>
          {tasksByProject.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={tasksByProject}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#14b8a6" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-500">
              Aucune donnée disponible
            </div>
          )}
        </div>
      </div>

      {tasks.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <TrendingUp className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-lg">Aucune statistique disponible</p>
          <p className="text-sm">Créez des tâches pour voir vos statistiques</p>
        </div>
      )}
    </div>
  );
};

export default StatsTab;
