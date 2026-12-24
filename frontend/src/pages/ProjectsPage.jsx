import { FolderPlus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import ProjectCard from '../components/ProjectCard';
import ProjectFormModal from '../components/ProjectFormModal';
import useAuth from '../hooks/useAuth';
import {
  createProject,
  deleteProject,
  fetchProjects,
  updateProject,
} from '../services/projectService';
import { fetchTasks } from '../services/taskService';
import { getErrorMessage } from '../utils/formatters';

export default function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const [projectToDelete, setProjectToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [projData, taskData] = await Promise.all([
        fetchProjects({ limit: 50 }),
        fetchTasks({ limit: 100 }),
      ]);
      setProjects(projData.projects || []);
      setTasks(taskData.tasks || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load projects.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const getProjectProgress = (projectId) => {
    const projectTasks = tasks.filter(
      (t) => (t.project?._id || t.project) === projectId
    );
    if (projectTasks.length === 0) return 0;
    const doneCount = projectTasks.filter((t) => t.status === 'Done').length;
    return Math.round((doneCount / projectTasks.length) * 100);
  };

  const handleSaveProject = async (payload) => {
    setSaving(true);
    setModalError('');
    try {
      if (editingProject) {
        const updated = await updateProject(editingProject._id, payload);
        setProjects((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
      } else {
        const created = await createProject(payload);
        setProjects((prev) => [created, ...prev]);
      }
      setModalOpen(false);
      setEditingProject(null);
    } catch (err) {
      setModalError(getErrorMessage(err, 'Failed to save project.'));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!projectToDelete) return;
    setDeleting(true);
    try {
      await deleteProject(projectToDelete._id);
      setProjects((prev) => prev.filter((p) => p._id !== projectToDelete._id));
      setTasks((prev) =>
        prev.filter((t) => (t.project?._id || t.project) !== projectToDelete._id)
      );
      setProjectToDelete(null);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete project.'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading projects..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Projects</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create projects, manage team members, and monitor completion progress.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingProject(null);
            setModalError('');
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 self-start rounded-md bg-blue-700 px-3.5 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
        >
          <FolderPlus className="h-4 w-4" />
          New Project
        </button>
      </div>

      <ErrorMessage message={error} onDismiss={() => setError('')} />

      {projects.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-700">No projects found</p>
          <p className="mt-1 text-xs text-slate-500">
            Create your first project to start organizing tasks.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const ownerId = project.owner?._id || project.owner;
            const isOwner = ownerId === user?._id;
            return (
              <ProjectCard
                key={project._id}
                project={project}
                isOwner={isOwner}
                progress={getProjectProgress(project._id)}
                onEdit={(proj) => {
                  setEditingProject(proj);
                  setModalError('');
                  setModalOpen(true);
                }}
                onDelete={(proj) => setProjectToDelete(proj)}
              />
            );
          })}
        </div>
      )}

      <ProjectFormModal
        isOpen={modalOpen}
        initialProject={editingProject}
        loading={saving}
        error={modalError}
        onSubmit={handleSaveProject}
        onClose={() => {
          setModalOpen(false);
          setEditingProject(null);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(projectToDelete)}
        title="Delete Project"
        message={`Are you sure you want to delete "${projectToDelete?.name}"? All tasks inside this project will also be deleted.`}
        confirmLabel="Delete Project"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setProjectToDelete(null)}
      />
    </div>
  );
}
