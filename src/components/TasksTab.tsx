import { useState, useMemo } from 'react';
import { useStore } from '../lib/store';
import { supabase } from '../lib/supabase';
import { Task, TaskFormData, SortOption } from '../types';
import { Plus, Pencil, Trash2, X, Filter, ArrowUpDown, CheckSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { FIBONACCI_SIZES, SORT_OPTIONS } from '../utils/constants';

const TasksTab = () => {
  const { tasks, types, projects, addTask, updateTask, deleteTask } = useStore();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState<TaskFormData>({
    titre: '',
    description: '',
    priorite: 50,
    importance: 50,
    taille: 3,
    type_id: '',
    projet_id: null,
  });
  const [notification, setNotification] = useState<string | null>(null);

  // Filters
  const [filterProjet, setFilterProjet] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('importance');
  const [showCompleted, setShowCompleted] = useState(true);

  const showNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  // Filter and sort tasks
  const filteredAndSortedTasks = useMemo(() => {
    let filtered = [...tasks];

    // Filter by project
    if (filterProjet) {
      filtered = filtered.filter((task) => task.projet_id === filterProjet);
    }

    // Filter by type
    if (filterType) {
      filtered = filtered.filter((task) => task.type_id === filterType);
    }

    // Filter by completion status
    if (!showCompleted) {
      filtered = filtered.filter((task) => !task.completed);
    }

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === 'importance') {
        return b.importance - a.importance;
      } else if (sortBy === 'priorite') {
        return b.priorite - a.priorite;
      } else if (sortBy === 'taille') {
        return a.taille - b.taille;
      }
      return 0;
    });

    return filtered;
  }, [tasks, filterProjet, filterType, sortBy, showCompleted]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.titre.trim()) {
      showNotification('Le titre est requis');
      return;
    }

    if (!formData.type_id) {
      showNotification('Le type est requis');
      return;
    }

    try {
      if (editingTask) {
        // Update existing task
        const { data, error } = await supabase
          .from('tasks')
          .update({
            titre: formData.titre,
            description: formData.description || null,
            priorite: formData.priorite,
            importance: formData.importance,
            taille: formData.taille,
            type_id: formData.type_id,
            projet_id: formData.projet_id || null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingTask.id)
          .select(`
            *,
            type:types(id, nom),
            projet:projets(id, nom, couleur)
          `)
          .single();

        if (error) throw error;
        updateTask(editingTask.id, data as Task);
        showNotification('Tâche modifiée avec succès');
      } else {
        // Create new task
        const { data, error } = await supabase
          .from('tasks')
          .insert([{
            titre: formData.titre,
            description: formData.description || null,
            priorite: formData.priorite,
            importance: formData.importance,
            taille: formData.taille,
            type_id: formData.type_id,
            projet_id: formData.projet_id || null,
          }])
          .select(`
            *,
            type:types(id, nom),
            projet:projets(id, nom, couleur)
          `)
          .single();

        if (error) throw error;
        addTask(data as Task);
        showNotification('Tâche créée avec succès');
      }

      resetForm();
    } catch (error) {
      console.error('Error saving task:', error);
      showNotification('Erreur lors de la sauvegarde');
    }
  };

  const handleToggleComplete = async (task: Task) => {
    try {
      const newCompleted = !task.completed;
      const { data, error } = await supabase
        .from('tasks')
        .update({
          completed: newCompleted,
          completed_at: newCompleted ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', task.id)
        .select(`
          *,
          type:types(id, nom),
          projet:projets(id, nom, couleur)
        `)
        .single();

      if (error) throw error;
      updateTask(task.id, data as Task);
      showNotification(newCompleted ? 'Tâche terminée' : 'Tâche réactivée');
    } catch (error) {
      console.error('Error toggling task:', error);
      showNotification('Erreur lors de la mise à jour');
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setFormData({
      titre: task.titre,
      description: task.description || '',
      priorite: task.priorite,
      importance: task.importance,
      taille: task.taille,
      type_id: task.type_id,
      projet_id: task.projet_id,
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (task: Task) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer la tâche "${task.titre}" ?`)) {
      return;
    }

    try {
      const { error } = await supabase.from('tasks').delete().eq('id', task.id);

      if (error) throw error;
      deleteTask(task.id);
      showNotification('Tâche supprimée avec succès');
    } catch (error) {
      console.error('Error deleting task:', error);
      showNotification('Erreur lors de la suppression');
    }
  };

  const resetForm = () => {
    setFormData({
      titre: '',
      description: '',
      priorite: 50,
      importance: 50,
      taille: 3,
      type_id: types[0]?.id || '',
      projet_id: null,
    });
    setEditingTask(null);
    setIsFormOpen(false);
  };

  const getProgressColor = (value: number) => {
    if (value >= 75) return 'bg-coral-500';
    if (value >= 50) return 'bg-peach-400';
    if (value >= 25) return 'bg-mint-400';
    return 'bg-sky-400';
  };

  return (
    <div className="space-y-6">
      {/* Notification Toast */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 right-4 bg-lavender-500 text-white px-6 py-3 rounded-lg shadow-lg z-50"
          >
            {notification}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Tâches</h2>
        <button
          onClick={() => {
            setFormData({ ...formData, type_id: types[0]?.id || '' });
            setIsFormOpen(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Ajouter une Tâche
        </button>
      </div>

      {/* Filters and Sort */}
      <div className="card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Filter className="w-4 h-4 inline mr-1" />
              Projet
            </label>
            <select
              value={filterProjet}
              onChange={(e) => setFilterProjet(e.target.value)}
              className="input-field"
            >
              <option value="">Tous les projets</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.nom}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Filter className="w-4 h-4 inline mr-1" />
              Type
            </label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="input-field"
            >
              <option value="">Tous les types</option>
              {types.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.nom}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <ArrowUpDown className="w-4 h-4 inline mr-1" />
              Trier par
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="input-field"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showCompleted}
                onChange={(e) => setShowCompleted(e.target.checked)}
                className="w-4 h-4 text-lavender-500 rounded focus:ring-lavender-400"
              />
              <span className="text-sm font-medium text-gray-700">
                Afficher terminées
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Form Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40 p-4"
            onClick={resetForm}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-card p-6 w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-900">
                  {editingTask ? 'Modifier la Tâche' : 'Nouvelle Tâche'}
                </h3>
                <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Titre *
                  </label>
                  <input
                    type="text"
                    value={formData.titre}
                    onChange={(e) => setFormData({ ...formData, titre: e.target.value })}
                    className="input-field"
                    placeholder="Ex: Implémenter la fonctionnalité de login"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="input-field resize-none"
                    rows={3}
                    placeholder="Décrivez la tâche en détails..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Type *
                    </label>
                    <select
                      value={formData.type_id}
                      onChange={(e) => setFormData({ ...formData, type_id: e.target.value })}
                      className="input-field"
                      required
                    >
                      <option value="">Sélectionner un type</option>
                      {types.map((type) => (
                        <option key={type.id} value={type.id}>
                          {type.nom}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Projet
                    </label>
                    <select
                      value={formData.projet_id || ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          projet_id: e.target.value || null,
                        })
                      }
                      className="input-field"
                    >
                      <option value="">Aucun projet</option>
                      {projects.map((project) => (
                        <option key={project.id} value={project.id}>
                          {project.nom}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priorité: {formData.priorite}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={formData.priorite}
                    onChange={(e) =>
                      setFormData({ ...formData, priorite: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Importance: {formData.importance}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={formData.importance}
                    onChange={(e) =>
                      setFormData({ ...formData, importance: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Taille (Fibonacci)
                  </label>
                  <div className="flex gap-2 flex-wrap">
                    {FIBONACCI_SIZES.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setFormData({ ...formData, taille: size })}
                        className={`px-4 py-2 rounded-lg font-medium transition-all ${
                          formData.taille === size
                            ? 'bg-lavender-500 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 justify-end">
                  <button type="button" onClick={resetForm} className="btn-secondary">
                    Annuler
                  </button>
                  <button type="submit" className="btn-primary">
                    {editingTask ? 'Modifier' : 'Créer'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tasks List */}
      <div className="space-y-4">
        {filteredAndSortedTasks.map((task) => (
          <motion.div
            key={task.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`card p-4 ${task.completed ? 'opacity-60' : ''}`}
          >
            <div className="flex gap-4">
              {/* Checkbox */}
              <div className="flex-shrink-0 pt-1">
                <button
                  onClick={() => handleToggleComplete(task)}
                  className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${
                    task.completed
                      ? 'bg-lavender-500 border-lavender-500'
                      : 'border-gray-300 hover:border-lavender-400'
                  }`}
                >
                  {task.completed && <CheckSquare className="w-4 h-4 text-white" />}
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <h3
                    className={`text-lg font-semibold ${
                      task.completed ? 'line-through text-gray-500' : 'text-gray-900'
                    }`}
                  >
                    {task.titre}
                  </h3>
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleEdit(task)}
                      className="p-2 text-lavender-500 hover:bg-lavender-50 rounded-lg transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(task)}
                      className="p-2 text-coral-500 hover:bg-coral-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {task.description && (
                  <p className="text-sm text-gray-600 mb-3">{task.description}</p>
                )}

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {task.type && (
                    <span className="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                      {task.type.nom}
                    </span>
                  )}
                  {task.projet && (
                    <span
                      className="inline-flex items-center px-2 py-1 text-white text-xs rounded"
                      style={{ backgroundColor: task.projet.couleur }}
                    >
                      {task.projet.nom}
                    </span>
                  )}
                  <span className="inline-flex items-center px-2 py-1 bg-lavender-100 text-lavender-700 text-xs rounded font-medium">
                    Taille: {task.taille}
                  </span>
                </div>

                {/* Progress Bars */}
                <div className="space-y-2">
                  <div>
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>Importance</span>
                      <span>{task.importance}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${getProgressColor(
                          task.importance
                        )}`}
                        style={{ width: `${task.importance}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>Priorité</span>
                      <span>{task.priorite}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${getProgressColor(
                          task.priorite
                        )}`}
                        style={{ width: `${task.priorite}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {filteredAndSortedTasks.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <CheckSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-lg">Aucune tâche</p>
          <p className="text-sm">
            {tasks.length === 0
              ? 'Commencez par créer votre première tâche'
              : 'Aucune tâche ne correspond aux filtres sélectionnés'}
          </p>
        </div>
      )}
    </div>
  );
};

export default TasksTab;
