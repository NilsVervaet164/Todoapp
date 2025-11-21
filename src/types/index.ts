export interface Task {
  id: string;
  titre: string;
  description: string | null;
  priorite: number;
  importance: number;
  taille: 1 | 2 | 3 | 5 | 8 | 13 | 21 | 34;
  type_id: string;
  projet_id: string | null;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  // Relations
  type?: Type;
  projet?: Project | null;
}

export interface Project {
  id: string;
  nom: string;
  categorie: 'pro' | 'perso';
  couleur: string;
  created_at: string;
  updated_at: string;
  // Virtual field for task count
  task_count?: number;
}

export interface Type {
  id: string;
  nom: string;
  created_at: string;
  updated_at: string;
}

export interface TaskFormData {
  titre: string;
  description: string;
  priorite: number;
  importance: number;
  taille: 1 | 2 | 3 | 5 | 8 | 13 | 21 | 34;
  type_id: string;
  projet_id: string | null;
}

export interface ProjectFormData {
  nom: string;
  categorie: 'pro' | 'perso';
  couleur: string;
}

export interface TypeFormData {
  nom: string;
}

export type SortOption = 'importance' | 'priorite' | 'taille';

export interface Statistics {
  activeTasks: number;
  completedToday: number;
  completedThisMonth: number;
  completedThisYear: number;
}
