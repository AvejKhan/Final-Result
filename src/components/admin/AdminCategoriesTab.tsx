import { ArrowDown, ArrowUp, Edit2, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { AVAILABLE_ICON_NAMES, CategoryIcon } from '../../components/CategoryIcon';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useData } from '../../context/DataContext';
import type { CategoryItem } from '../../types';
import { cleanText, slugify } from '../../utils/security';

export function AdminCategoriesTab({ onNotify }: { onNotify: (msg: string) => void }) {
  const { categories, services, updateCategories, updateServices } = useData();
  const ordered = [...categories].sort((a, b) => a.order - b.order);

  const [editing, setEditing] = useState<CategoryItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CategoryItem | null>(null);

  const openNew = () => {
    setIsNew(true);
    setEditing({
      id: `cat-${Date.now()}`,
      name: '',
      slug: '',
      description: '',
      icon: 'Briefcase',
      order: ordered.length + 1,
    });
  };

  const openEdit = (cat: CategoryItem) => {
    setIsNew(false);
    setEditing({ ...cat });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const cleanName = cleanText(editing.name, 100);
    if (!cleanName) return;

    const cleanCat: CategoryItem = {
      ...editing,
      name: cleanName,
      slug: cleanText(editing.slug, 100) || slugify(cleanName),
      description: cleanText(editing.description, 400),
    };

    if (isNew) {
      await updateCategories([...ordered, cleanCat]);
      onNotify(`Category "${cleanCat.name}" added.`);
    } else {
      const oldCat = ordered.find((c) => c.id === cleanCat.id);
      const nextCats = ordered.map((c) => (c.id === cleanCat.id ? cleanCat : c));
      await updateCategories(nextCats);

      // Keep services referencing the renamed category synchronized
      if (oldCat && oldCat.name !== cleanCat.name) {
        const nextServices = services.map((s) =>
          s.category.toLowerCase() === oldCat.name.toLowerCase()
            ? { ...s, category: cleanCat.name }
            : s
        );
        await updateServices(nextServices);
      }
      onNotify(`Category "${cleanCat.name}" updated.`);
    }
    setEditing(null);
  };

  const moveCategory = async (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= ordered.length) return;
    const copy = [...ordered];
    const [item] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, item);
    const reordered = copy.map((cat, idx) => ({ ...cat, order: idx + 1 }));
    await updateCategories(reordered);
    onNotify('Category order updated.');
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const next = ordered
      .filter((c) => c.id !== deleteTarget.id)
      .map((c, idx) => ({ ...c, order: idx + 1 }));
    await updateCategories(next);
    onNotify(`Category "${deleteTarget.name}" deleted.`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">Category Management</h2>
          <p className="text-sm text-slate-600">
            Add, rename, delete, or reorder service categories displayed on the public directory.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-navy-800"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Category</span>
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Services</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ordered.map((cat, idx) => {
                const count = services.filter(
                  (s) => s.category.toLowerCase() === cat.name.toLowerCase()
                ).length;
                return (
                  <tr key={cat.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <div className="inline-flex items-center gap-1">
                        <span className="w-6 font-mono text-xs font-bold text-slate-500">
                          #{cat.order}
                        </span>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveCategory(idx, -1)}
                          className="rounded-md p-1 text-slate-500 hover:bg-slate-200 disabled:opacity-30"
                          aria-label={`Move ${cat.name} up`}
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === ordered.length - 1}
                          onClick={() => moveCategory(idx, 1)}
                          className="rounded-md p-1 text-slate-500 hover:bg-slate-200 disabled:opacity-30"
                          aria-label={`Move ${cat.name} down`}
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900/8 text-navy-900">
                          <CategoryIcon name={cat.icon} className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">{cat.name}</div>
                          <div className="font-mono text-[11px] text-slate-400">{cat.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td className="max-w-xs px-4 py-3 text-xs text-slate-600">{cat.description}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-700">{count}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(cat)}
                          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-navy-900"
                          aria-label={`Edit ${cat.name}`}
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cat)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          aria-label={`Delete ${cat.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Category Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
          >
            <h3 className="font-display text-lg font-bold text-slate-900">
              {isNew ? 'Add Category' : 'Edit Category'}
            </h3>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700">Category Name *</label>
                <input
                  type="text"
                  required
                  value={editing.name}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      name: e.target.value,
                      slug: isNew ? slugify(e.target.value) : editing.slug,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700">Slug</label>
                <input
                  type="text"
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700">Icon</label>
                <select
                  value={editing.icon}
                  onChange={(e) => setEditing({ ...editing, icon: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                >
                  {AVAILABLE_ICON_NAMES.map((iconName) => (
                    <option key={iconName} value={iconName}>
                      {iconName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700">Description</label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-navy-900 px-5 py-2 text-sm font-bold text-white hover:bg-navy-800"
              >
                Save Category
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category?"
        description={`Delete "${deleteTarget?.name}"? Existing services assigned to this category will keep their category text until reassigned.`}
        confirmLabel="Delete Category"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
