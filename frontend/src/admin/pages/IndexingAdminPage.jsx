import { useCallback, useEffect, useState } from "react";
import { DatabaseZap, CheckCircle2, XCircle, RefreshCw } from "lucide-react";
import { adminCmsService } from "../services/adminCmsService";
import { useToast } from "../../hooks/useToast";
import { extractArray } from "../../utils/formatters";
import { Card, CardHeader } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { StatusBadge } from "../../components/ui/Badge";
import { EmptyState, Skeleton } from "../../components/ui/Feedback";
import { BackendNotice } from "../../components/common/BackendNotice";

export function IndexingAdminPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [backend404, setBackend404] = useState(false);
  const [readyDocs, setReadyDocs] = useState([]);
  const [allDocs, setAllDocs] = useState([]);
  const [busyId, setBusyId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setBackend404(false);
    const [readyRes, allRes] = await Promise.allSettled([
      adminCmsService.knowledge.getReadyForIndexing(),
      adminCmsService.knowledge.list({ limit: 50 })
    ]);

    if (
      (readyRes.status === "rejected" && readyRes.reason?.isNotFound) ||
      (allRes.status === "rejected" && allRes.reason?.isNotFound)
    ) {
      setBackend404(true);
    }

    if (readyRes.status === "fulfilled") {
      setReadyDocs(extractArray(readyRes.value, ["documents"]));
    }
    if (allRes.status === "fulfilled") {
      setAllDocs(extractArray(allRes.value, ["documents"]));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleIndex = async (doc) => {
    setBusyId(doc._id);
    try {
      if (doc.availableForRAG) {
        await adminCmsService.knowledge.markNotIndexed(doc._id);
        toast.info("Document marked as not indexed.");
      } else {
        await adminCmsService.knowledge.markIndexed(doc._id);
        toast.success("Document marked as indexed.");
      }
      loadData();
    } catch (err) {
      toast.error(err.message || "Failed to update indexing status.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI Knowledge & Indexing</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Manage RAG indexing readiness via `/api/knowledge/ready-for-indexing`, `/:id/index`, and `/:id/unindex`.
          </p>
        </div>
        <Button variant="secondary" onClick={loadData} loading={loading}>
          <RefreshCw className="w-4 h-4" /> Refresh
        </Button>
      </div>

      {backend404 && (
        <BackendNotice
          title="Knowledge Indexing Routes Not Mounted Yet"
          message="These operations map directly to backend/careerCMS/routes/knowledgeRoutes.js, which is not yet mounted in backend/app.js."
          onRetry={loadData}
        />
      )}

      <Card>
        <CardHeader
          title={`Ready for Indexing (${readyDocs.length})`}
          subtitle="Published knowledge documents awaiting or eligible for vector indexing"
        />
        {loading ? (
          <Skeleton className="h-32" />
        ) : allDocs.length > 0 ? (
          <div className="divide-y divide-[#E2E8F0]">
            {allDocs.map((doc) => (
              <div
                key={doc._id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{doc.title}</p>
                  <p className="text-xs text-[#64748B]">
                    Category: {doc.category} • Chunks: {doc.chunkCount ?? 0}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <StatusBadge status={doc.availableForRAG ? "indexed" : "pending"} />
                  <Button
                    size="sm"
                    variant={doc.availableForRAG ? "secondary" : "teal"}
                    loading={busyId === doc._id}
                    onClick={() => handleToggleIndex(doc)}
                  >
                    {doc.availableForRAG ? (
                      <>
                        <XCircle className="w-3.5 h-3.5" /> Unindex
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mark Indexed
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={DatabaseZap}
            title="No knowledge documents available"
            description="Add knowledge documents first in the Knowledge Documents section."
          />
        )}
      </Card>
    </div>
  );
}
