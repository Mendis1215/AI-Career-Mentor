import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, CheckCircle2, EyeOff } from "lucide-react";
import { useToast } from "../../hooks/useToast";
import { extractArray } from "../../utils/formatters";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input, Select, Textarea } from "../../components/ui/FormControls";
import { StatusBadge } from "../../components/ui/Badge";
import { Modal, ConfirmDialog } from "../../components/ui/Modal";
import { EmptyState, Skeleton } from "../../components/ui/Feedback";
import { BackendNotice } from "../../components/common/BackendNotice";

export function ResourceManagerPage({
  title,
  subtitle,
  service,
  dataKey,
  columns = [],
  fields = [],
  supportsPublishing = true,
  searchPlaceholder = "Search records..."
}) {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [backend404, setBackend404] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formState, setFormState] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setBackend404(false);
    try {
      const data = await service.list({ limit: 100 });
      setItems(extractArray(data, [dataKey, "items", "records"]));
    } catch (err) {
      if (err.isNotFound) setBackend404(true);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [service, dataKey]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesStatus = statusFilter === "all" || item.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return JSON.stringify(item).toLowerCase().includes(q);
    });
  }, [items, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openCreate = () => {
    const defaults = {};
    fields.forEach((f) => {
      defaults[f.name] = f.defaultValue ?? "";
    });
    setEditingItem(null);
    setFormState(defaults);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    const initial = {};
    fields.forEach((f) => {
      const val = item[f.name];
      if (f.type === "csv") {
        initial[f.name] = Array.isArray(val) ? val.join(", ") : val || "";
      } else if (val && typeof val === "object" && val._id) {
        initial[f.name] = val._id;
      } else {
        initial[f.name] = val ?? f.defaultValue ?? "";
      }
    });
    setEditingItem(item);
    setFormState(initial);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {};
      fields.forEach((f) => {
        const raw = formState[f.name];
        if (f.type === "csv") {
          payload[f.name] = String(raw || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        } else if (f.type === "number") {
          if (raw !== "" && raw !== null && raw !== undefined) {
            payload[f.name] = Number(raw);
          }
        } else if (raw !== "") {
          payload[f.name] = raw;
        }
      });

      if (editingItem?._id) {
        await service.update(editingItem._id, payload);
        toast.success(`${title} record updated.`);
      } else {
        await service.create(payload);
        toast.success(`${title} record created.`);
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message || "Operation failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;
    setDeleting(true);
    try {
      await service.remove(deleteTarget._id);
      toast.success("Record deleted.");
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(err.message || "Delete failed.");
    } finally {
      setDeleting(false);
    }
  };

  const handleTogglePublish = async (item) => {
    try {
      if (item.status === "published") {
        await service.unpublish(item._id);
        toast.info("Record unpublished.");
      } else {
        await service.publish(item._id);
        toast.success("Record published.");
      }
      loadData();
    } catch (err) {
      toast.error(err.message || "Failed to update publishing status.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          <p className="text-sm text-[#64748B] mt-1">{subtitle}</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" /> Create New
        </Button>
      </div>

      {backend404 && (
        <BackendNotice
          title="Career CMS Route Not Mounted Yet"
          message="This admin interface is wired to the Career CMS backend endpoints, which are not currently mounted in backend/app.js (see review notes)."
          onRetry={loadData}
        />
      )}

      <Card padding="p-4">
        <div className="grid sm:grid-cols-3 gap-3">
          <Input
            icon={Search}
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          {supportsPublishing && (
            <Select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { value: "all", label: "All Statuses" },
                { value: "published", label: "Published" },
                { value: "draft", label: "Draft" },
                { value: "archived", label: "Archived" }
              ]}
            />
          )}
        </div>
      </Card>

      <Card padding="p-0" className="overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-6" />
            <Skeleton className="h-6" />
            <Skeleton className="h-6" />
          </div>
        ) : paged.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    {columns.map((col) => (
                      <th key={col.key} className="px-4 py-3">
                        {col.label}
                      </th>
                    ))}
                    {supportsPublishing && <th className="px-4 py-3">Status</th>}
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {paged.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50/70">
                      {columns.map((col) => (
                        <td key={col.key} className="px-4 py-3 text-[#334155]">
                          {col.render ? col.render(item) : item[col.key] || "—"}
                        </td>
                      ))}
                      {supportsPublishing && (
                        <td className="px-4 py-3">
                          <StatusBadge status={item.status || "draft"} />
                        </td>
                      )}
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          {supportsPublishing && (
                            <button
                              type="button"
                              onClick={() => handleTogglePublish(item)}
                              title={item.status === "published" ? "Unpublish" : "Publish"}
                              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0D9488]"
                            >
                              {item.status === "published" ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <CheckCircle2 className="w-4 h-4" />
                              )}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            title="Edit"
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#2563EB]"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            title="Delete"
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="px-4 py-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
                <span>
                  Page {page} of {totalPages} ({filtered.length} total)
                </span>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="p-6">
            <EmptyState
              title={`No ${title.toLowerCase()} found`}
              description="Create a new record or verify that the Career CMS routes are mounted on the backend."
              action={
                <Button size="sm" onClick={openCreate}>
                  <Plus className="w-4 h-4" /> Create First Record
                </Button>
              }
            />
          </div>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? `Edit ${title}` : `Create ${title}`}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {fields.map((field) => {
            if (field.type === "textarea") {
              return (
                <Textarea
                  key={field.name}
                  label={field.label}
                  value={formState[field.name] ?? ""}
                  onChange={(e) =>
                    setFormState({ ...formState, [field.name]: e.target.value })
                  }
                  required={field.required}
                  placeholder={field.placeholder}
                />
              );
            }
            if (field.type === "select") {
              return (
                <Select
                  key={field.name}
                  label={field.label}
                  value={formState[field.name] ?? ""}
                  onChange={(e) =>
                    setFormState({ ...formState, [field.name]: e.target.value })
                  }
                  options={field.options || []}
                  required={field.required}
                />
              );
            }
            return (
              <Input
                key={field.name}
                type={field.type === "number" ? "number" : "text"}
                label={field.label}
                value={formState[field.name] ?? ""}
                onChange={(e) =>
                  setFormState({ ...formState, [field.name]: e.target.value })
                }
                required={field.required}
                placeholder={field.placeholder}
                hint={field.hint}
              />
            );
          })}

          <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingItem ? "Save Changes" : "Create"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Record"
        message="This will permanently delete or deactivate the selected CMS record. Continue?"
        confirmLabel="Delete"
      />
    </div>
  );
}
