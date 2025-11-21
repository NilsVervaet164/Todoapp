import { useState } from 'react';
import { useStore } from '../lib/store';
import { supabase } from '../lib/supabase';
import { Project, ProjectFormData } from '../types';
import { Plus, Pencil, Trash2, X, FolderKanban, Briefcase, Home } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { PROJECT_COLORS } from '../utils/constants';

const ProjectsTab = () => {
  const { projects, tasks, addProject, updateProject, deleteProject } = useStore();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [formData, setFormData] = useState<ProjectFormData>({
    nom: '',
    categorie: 'perso',
    couleur: PROJECT_COLORS[0],
  });
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nom.trim()) {
      showNotification('Le nom est requis');
      return;
    }

    try {
      if (editingProject) {
        // Update existing project
        const { data, error } = await supabase
          .from('projets')
          .update({
            nom: formData.nom,
            categorie: formData.categorie,
            couleur: formData.couleur,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingProject.id)
          .select()
          .single();

        if (error) throw error;
        updateProject(editingProject.id, data);
        showNotification('Projet modifié avec succès');
      } else {
        // Create new project
        const { data, error } = await supabase
          .from('projets')
          .insert([formData])
          .select()
          .single();

        if (error) throw error;
        addProject(data as Project);
        showNotification('Projet créé avec succès');
      }

      resetForm();
    } catch (error) {
      console.error('Error saving project:', error);
      showNotification('Erreur lors de la sauvegarde');
    }
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    setFormData({
      nom: project.nom,
      categorie: project.categorie,
      couleur: project.couleur,
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (project: Project) => {
    // Check if project has tasks
    const projectTasks = tasks.filter((task) => task.projet_id === project.id);

    if (projectTasks.length > 0) {
      showNotification(
        `Impossible de supprimer: ${projectTasks.length} tâche(s) associée(s)`
      );
      return;
    }

    if (!confirm(`Êtes-vous sûr de vouloir supprimer le projet "${project.nom}" ?`)) {
      return;
    }

    try {
      const { error } = await supabase.from('projets').delete().eq('id', project.id);

      if (error) throw error;
      deleteProject(project.id);
      showNotification('Projet supprimé avec succès');
    } catch (error) {
      console.error('Error deleting project:', error);
      showNotification('Erreur lors de la suppression');
    }
  };

  const resetForm = () => {
    setFormData({
      nom: '',
      categorie: 'perso',
      couleur: PROJECT_COLORS[0],
    });
    setEditingProject(null);
    setIsFormOpen(false);
  };

  const getProjectTaskCount = (projectId: string) => {
    return tasks.filter((task) => task.projet_id === projectId).length;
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
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Projets</h2>
        <button
          onClick={() => setIsFormOpen(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Ajouter un Projet
        </button>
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
              className="bg-white rounded-card p-6 w-full max-w-md shadow-xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-900">
                  {editingProject ? 'Modifier le Projet' : 'Nouveau Projet'}
                </h3>
                <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nom du Projet *
                  </label>
                  <input
                    type="text"
                    value={formData.nom}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                    className="input-field"
                    placeholder="Ex: Application Mobile"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Catégorie *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, categorie: 'pro' })}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        formData.categorie === 'pro'
                          ? 'border-lavender-500 bg-lavender-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <Briefcase className="w-6 h-6 mx-auto mb-2" />
                      <span className="block text-sm font-medium">Pro</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, categorie: 'perso' })}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        formData.categorie === 'perso'
                          ? 'border-lavender-500 bg-lavender-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <Home className="w-6 h-6 mx-auto mb-2" />
                      <span className="block text-sm font-medium">Perso</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Couleur *
                  </label>
                  <div className="grid grid-cols-10 gap-2">
                    {PROJECT_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setFormData({ ...formData, couleur: color })}
                        className={`w-8 h-8 rounded-full transition-transform hover:scale-110 ${
                          formData.couleur === color ? 'ring-2 ring-offset-2 ring-gray-400' : ''
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 justify-end">
                  <button type="button" onClick={resetForm} className="btn-secondary">
                    Annuler
                  </button>
                  <button type="submit" className="btn-primary">
                    {editingProject ? 'Modifier' : 'Créer'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((project) => {
          const taskCount = getProjectTaskCount(project.id);
          return (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="card p-4 hover:shadow-card-hover"
            >
              <div className="flex items-start gap-3 mb-3">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: project.couleur }}
                >
                  <FolderKanban className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{project.nom}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="inline-flex items-center gap-1 text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">
                      {project.categorie === 'pro' ? (
                        <>
                          <Briefcase className="w-3 h-3" /> Pro
                        </>
                      ) : (
                        <>
                          <Home className="w-3 h-3" /> Perso
                        </>
                      )}
                    </span>
                    <span className="text-xs text-gray-500">
                      {taskCount} tâche{taskCount !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => handleEdit(project)}
                  className="p-2 text-lavender-500 hover:bg-lavender-50 rounded-lg transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(project)}
                  className="p-2 text-coral-500 hover:bg-coral-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {projects.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <FolderKanban className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-lg">Aucun projet</p>
          <p className="text-sm">Commencez par créer votre premier projet</p>
        </div>
      )}
    </div>
  );
};

export default ProjectsTab;
