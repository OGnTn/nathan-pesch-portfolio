import React, { useState, useRef } from 'react';
import { PortfolioData, Project } from '../types';
import { Reorder } from 'motion/react';
import { GripVertical, Plus, Trash2, Image as ImageIcon, X } from 'lucide-react';
import { cn } from '../utils';

interface DashboardProps {
  data: PortfolioData;
  setData: (data: PortfolioData) => void;
}

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 rounded-[3px] border border-[var(--line-strong)] bg-transparent focus:bg-[var(--surface)] focus:border-[var(--ink)] outline-none transition-colors text-[14px]';

const LABEL_CLASS = 'text-[12px] font-medium text-[var(--ink-muted)] block mb-1.5';

export default function Dashboard({ data, setData }: DashboardProps) {
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

  const handleUpdateProfile = (field: keyof PortfolioData, value: string) => {
    setData({ ...data, [field]: value });
  };

  const handleReorder = (newProjects: Project[]) => {
    setData({ ...data, projects: newProjects });
  };

  const addProject = () => {
    const newProject: Project = {
      id: crypto.randomUUID(),
      title: 'New Project',
      description: 'Describe your project here...',
      images: [],
      tags: [],
    };
    setData({ ...data, projects: [newProject, ...data.projects] });
    setEditingProjectId(newProject.id);
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    setData({
      ...data,
      projects: data.projects.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    });
  };

  const deleteProject = (id: string) => {
    if (confirm('Delete this project?')) {
      setData({
        ...data,
        projects: data.projects.filter((p) => p.id !== id),
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 sm:px-8 py-12 space-y-12">
      <section className="space-y-5">
        <h2 className="text-[22px] border-b border-[var(--line)] pb-3">Profile Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border border-[var(--line)] rounded-[4px] p-6 sm:p-8">
          <div>
            <label className={LABEL_CLASS}>Name</label>
            <input
              type="text"
              value={data.name}
              onChange={(e) => handleUpdateProfile('name', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Email</label>
            <input
              type="email"
              value={data.email}
              onChange={(e) => handleUpdateProfile('email', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="md:col-span-2">
            <label className={LABEL_CLASS}>Bio (Markdown supported; first paragraph is the subtitle)</label>
            <textarea
              value={data.bio}
              onChange={(e) => handleUpdateProfile('bio', e.target.value)}
              rows={5}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>GitHub URL</label>
            <input
              type="url"
              value={data.github}
              onChange={(e) => handleUpdateProfile('github', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>LinkedIn URL</label>
            <input
              type="url"
              value={data.linkedin}
              onChange={(e) => handleUpdateProfile('linkedin', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>CV / Resume Path</label>
            <input
              type="text"
              value={data.cv || ''}
              onChange={(e) => handleUpdateProfile('cv', e.target.value)}
              placeholder="./nathan_pesch_cv_2026.pdf"
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <h2 className="text-[22px]">Projects</h2>
          <button
            type="button"
            onClick={addProject}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] bg-[var(--ink)] text-[var(--bg)] text-[13px] font-medium hover:opacity-85 transition-opacity cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Project
          </button>
        </div>

        <Reorder.Group axis="y" values={data.projects} onReorder={handleReorder} className="space-y-3">
          {data.projects.map((project) => (
            <ProjectEditor
              key={project.id}
              project={project}
              isEditing={editingProjectId === project.id}
              onToggleEdit={() => setEditingProjectId(editingProjectId === project.id ? null : project.id)}
              onUpdate={(updates) => updateProject(project.id, updates)}
              onDelete={() => deleteProject(project.id)}
            />
          ))}
        </Reorder.Group>

        {data.projects.length === 0 && (
          <div className="text-center py-12 border border-dashed border-[var(--line-strong)] rounded-[4px]">
            <p className="text-[14px] text-[var(--ink-muted)]">No projects yet. Click &ldquo;Add Project&rdquo; to start.</p>
          </div>
        )}
      </section>
    </div>
  );
}

function ProjectEditor({
  project,
  isEditing,
  onToggleEdit,
  onUpdate,
  onDelete,
}: {
  project: Project;
  isEditing: boolean;
  onToggleEdit: () => void;
  onUpdate: (updates: Partial<Project>) => void;
  onDelete: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTagAdd = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && e.currentTarget.value) {
      e.preventDefault();
      const newTag = e.currentTarget.value.trim();
      if (newTag && !project.tags.includes(newTag)) {
        onUpdate({ tags: [...project.tags, newTag] });
      }
      e.currentTarget.value = '';
    }
  };

  const removeTag = (tagToRemove: string) => {
    onUpdate({ tags: project.tags.filter((t) => t !== tagToRemove) });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      alert('Files must be under 50MB.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/upload', { method: 'POST', body: formData });
      if (response.ok) {
        const result = await response.json();
        onUpdate({ images: [...project.images, result.url] });
      } else {
        alert('Failed to upload file');
      }
    } catch (error) {
      console.error('Upload error', error);
      alert('Upload error');
    }
  };

  const removeImage = (index: number) => {
    const newImages = [...project.images];
    newImages.splice(index, 1);
    onUpdate({ images: newImages });
  };

  return (
    <Reorder.Item
      value={project}
      className={cn(
        'rounded-[4px] border border-[var(--line)] overflow-hidden transition-colors',
        isEditing && 'bg-[var(--surface)]/45 border-[var(--line-strong)]'
      )}
    >
      <div className="flex items-center justify-between p-4 border-b border-[var(--line)]">
        <div className="flex items-center gap-3 min-w-0">
          <button type="button" className="cursor-grab active:cursor-grabbing text-[var(--ink-faint)] hover:text-[var(--ink)]">
            <GripVertical className="w-4 h-4" />
          </button>
          <button type="button" onClick={onToggleEdit} className="text-[16px] font-medium text-left truncate cursor-pointer">
            {project.title || 'Untitled Project'}
          </button>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={onToggleEdit}
            className="text-[13px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            {isEditing ? 'Close' : 'Edit'}
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete ${project.title}`}
            className="p-1 text-[var(--ink-faint)] hover:text-[var(--ink)] transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isEditing && (
        <div className="p-6 space-y-6">
          <div>
            <label className={LABEL_CLASS}>Title</label>
            <input
              type="text"
              value={project.title}
              onChange={(e) => onUpdate({ title: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Description (Markdown supported)</label>
            <textarea
              value={project.description}
              onChange={(e) => onUpdate({ description: e.target.value })}
              rows={5}
              className={`${INPUT_CLASS} resize-y`}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Tags</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[3px] bg-[var(--surface)] border border-[var(--line)] text-[12px] text-[var(--ink-muted)]"
                >
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)} className="hover:text-[var(--ink)] cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <input
              type="text"
              placeholder="Type a tag and press Enter"
              onKeyDown={handleTagAdd}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Media</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {project.images.map((img, i) => (
                <div
                  key={i}
                  className="group relative aspect-video rounded-[3px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden"
                >
                  {img.startsWith('data:video/') || /\.(mp4|webm|ogg|mov)$/i.test(img) ? (
                    <video src={img} className="w-full h-full object-cover" muted playsInline />
                  ) : (
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/70 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-col items-center justify-center gap-1.5 aspect-video rounded-[3px] border border-dashed border-[var(--line-strong)] text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
              >
                <ImageIcon className="w-4 h-4" />
                <span className="text-[12px]">Add Media</span>
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*,video/*"
                className="hidden"
              />
            </div>
          </div>
        </div>
      )}
    </Reorder.Item>
  );
}
