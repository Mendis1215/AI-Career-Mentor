import { KNOWLEDGE_CATEGORIES } from "../../utils/constants";
import { formatDate } from "../../utils/formatters";
import { adminCmsService } from "../services/adminCmsService";
import { ResourceManagerPage } from "../components/ResourceManagerPage";
import { StatusBadge } from "../../components/ui/Badge";

export function KnowledgeDocsAdminPage() {
  return (
    <ResourceManagerPage
      title="Knowledge Documents"
      subtitle="Manage documents powering the AI Career Mentor RAG knowledge base."
      service={adminCmsService.knowledge}
      dataKey="documents"
      columns={[
        { key: "title", label: "Document Name" },
        { key: "documentType", label: "Type" },
        { key: "category", label: "Category" },
        {
          key: "createdAt",
          label: "Upload Date",
          render: (item) => formatDate(item.createdAt)
        },
        {
          key: "processingStatus",
          label: "Processing",
          render: (item) => <StatusBadge status={item.processingStatus || "pending"} />
        },
        {
          key: "embeddingStatus",
          label: "Indexing",
          render: (item) => (
            <StatusBadge
              status={
                item.availableForRAG
                  ? "indexed"
                  : item.embeddingStatus || "pending"
              }
            />
          )
        }
      ]}
      fields={[
        { name: "title", label: "Document Title", required: true },
        {
          name: "category",
          label: "Category",
          type: "select",
          defaultValue: "career",
          options: KNOWLEDGE_CATEGORIES
        },
        {
          name: "documentType",
          label: "Document Type",
          type: "select",
          defaultValue: "markdown",
          options: ["pdf", "docx", "txt", "markdown", "csv"]
        },
        { name: "sourceUrl", label: "Source URL (optional)" },
        { name: "description", label: "Description", type: "textarea" },
        {
          name: "content",
          label: "Document Text Content",
          type: "textarea",
          placeholder: "Paste knowledge text content for RAG indexing..."
        }
      ]}
    />
  );
}
