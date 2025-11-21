import { useState } from 'react';
import { useStore } from '../lib/store';
import { supabase } from '../lib/supabase';
import { Type, TypeFormData } from '../types';
import { Plus, Pencil, Trash2, X, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const TypesTab = () => {
  const { types, addType, updateType, deleteType } = useStore();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingType, setEditingType] = useState<Type | null>(null);
  const [formData, setFormData] = useState<TypeFormData>({ nom: '' });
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
      if (editingType) {
        // Update existing type
        const { data, error } = await supabase
          .from('types')
          .update({ nom: formData.nom, updated_at: new Date().toISOString() })
          .eq('id', editingType.id)
          .select()
          .single();

        if (error) throw error;
        updateType(editingType.id, data);
        showNotification('Type modifié avec succès');
      } else {
        // Create new type
        const { data, error } = await supabase
          .from('types')
          .insert([{ nom: formData.nom }])
          .select()
          .single();

        if (error) throw error;
        addType(data as Type);
        showNotification('Type créé avec succès');
      }

      resetForm();
    } catch (error) {
      console.error('Error saving type:', error);
      showNotification('Erreur lors de la sauvegarde');
    }
  };

  const handleEdit = (type: Type) => {
    setEditingType(type);
    setFormData({ nom: type.nom });
    setIsFormOpen(true);
  };

  const handleDelete = async (type: Type) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer le type "${type.nom}" ?`)) {
      return;
    }

    try {
      const { error } = await supabase.from('types').delete().eq('id', type.id);

      if (error) throw error;
      deleteType(type.id);
      showNotification('Type supprimé avec succès');
    } catch (error) {
      console.error('Error deleting type:', error);
      showNotification('Erreur lors de la suppression');
    }
  };

  const resetForm = () => {
    setFormData({ nom: '' });
    setEditingType(null);
    setIsFormOpen(false);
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
        <h2 className="text-2xl font-bold text-gray-900">Types de Tâches</h2>
        <button
          onClick={() => setIsFormOpen(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Ajouter un Type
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
              className="bg-white rounded-card p-6 w-full max-w-md shadow-xl"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-900">
                  {editingType ? 'Modifier le Type' : 'Nouveau Type'}
                </h3>
                <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nom du Type *
                  </label>
                  <input
                    type="text"
                    value={formData.nom}
                    onChange={(e) => setFormData({ nom: e.target.value })}
                    className="input-field"
                    placeholder="Ex: Tâche, Bug, Amélioration..."
                    required
                  />
                </div>

                <div className="flex gap-3 justify-end">
                  <button type="button" onClick={resetForm} className="btn-secondary">
                    Annuler
                  </button>
                  <button type="submit" className="btn-primary">
                    {editingType ? 'Modifier' : 'Créer'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Types Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {types.map((type) => (
          <motion.div
            key={type.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="card p-4 hover:shadow-card-hover"
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">{type.nom}</h3>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(type)}
                  className="p-2 text-lavender-500 hover:bg-lavender-50 rounded-lg transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(type)}
                  className="p-2 text-coral-500 hover:bg-coral-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {types.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <Tag className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-lg">Aucun type de tâche</p>
          <p className="text-sm">Commencez par créer votre premier type</p>
        </div>
      )}
    </div>
  );
};

export default TypesTab;
