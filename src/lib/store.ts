import { create } from 'zustand';
import { Task, Project, Type } from '../types';

interface AppState {
  tasks: Task[];
  projects: Project[];
  types: Type[];
  selectedTab: 'tasks' | 'projects' | 'types' | 'stats';

  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;

  setProjects: (projects: Project[]) => void;
  addProject: (project: Project) => void;
  updateProject: (id: string, project: Partial<Project>) => void;
  deleteProject: (id: string) => void;

  setTypes: (types: Type[]) => void;
  addType: (type: Type) => void;
  updateType: (id: string, type: Partial<Type>) => void;
  deleteType: (id: string) => void;

  setSelectedTab: (tab: 'tasks' | 'projects' | 'types' | 'stats') => void;
}

export const useStore = create<AppState>((set) => ({
  tasks: [],
  projects: [],
  types: [],
  selectedTab: 'tasks',

  setTasks: (tasks) => set({ tasks }),
  addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
  updateTask: (id, updatedTask) =>
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id ? { ...task, ...updatedTask } : task
      ),
    })),
  deleteTask: (id) =>
    set((state) => ({
      tasks: state.tasks.filter((task) => task.id !== id),
    })),

  setProjects: (projects) => set({ projects }),
  addProject: (project) => set((state) => ({ projects: [...state.projects, project] })),
  updateProject: (id, updatedProject) =>
    set((state) => ({
      projects: state.projects.map((project) =>
        project.id === id ? { ...project, ...updatedProject } : project
      ),
    })),
  deleteProject: (id) =>
    set((state) => ({
      projects: state.projects.filter((project) => project.id !== id),
    })),

  setTypes: (types) => set({ types }),
  addType: (type) => set((state) => ({ types: [...state.types, type] })),
  updateType: (id, updatedType) =>
    set((state) => ({
      types: state.types.map((type) =>
        type.id === id ? { ...type, ...updatedType } : type
      ),
    })),
  deleteType: (id) =>
    set((state) => ({
      types: state.types.filter((type) => type.id !== id),
    })),

  setSelectedTab: (tab) => set({ selectedTab: tab }),
}));
