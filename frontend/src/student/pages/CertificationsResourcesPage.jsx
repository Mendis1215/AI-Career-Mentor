import { useCallback, useEffect, useMemo, useState } from "react";
import { Award, BookOpen, ExternalLink, Search } from "lucide-react";
import { studentService } from "../services/studentService";
import { RESOURCE_TYPES } from "../../utils/constants";
import { extractArray } from "../../utils/formatters";
import { Card } from "../../components/ui/Card";
import { Input, Select } from "../../components/ui/FormControls";
import { Badge } from "../../components/ui/Badge";
import { EmptyState, Skeleton, Tabs } from "../../components/ui/Feedback";

export function CertificationsResourcesPage() {
  const [tab, setTab] = useState("certifications");
  const [loading, setLoading] = useState(true);
  const [certifications, setCertifications] = useState([]);
  const [resources, setResources] = useState([]);

  const [search, setSearch] = useState("");
  const [resourceType, setResourceType] = useState("all");
  const [pricing, setPricing] = useState("all");

  const loadAll = useCallback(async () => {
    setLoading(true);
    const [certRes, resRes] = await Promise.allSettled([
      studentService.getCatalogCertifications({ limit: 50 }),
      studentService.getCatalogResources({ limit: 50 })
    ]);

    if (certRes.status === "fulfilled") {
      setCertifications(extractArray(certRes.value, ["certifications"]));
    }
    if (resRes.status === "fulfilled") {
      setResources(extractArray(resRes.value, ["resources", "learningResources"]));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filteredCerts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return certifications.filter(
      (c) =>
        !q ||
        c.name?.toLowerCase().includes(q) ||
        c.provider?.toLowerCase().includes(q)
    );
  }, [certifications, search]);

  const filteredResources = useMemo(() => {
    const q = search.trim().toLowerCase();
    return resources.filter((r) => {
      const matchSearch =
        !q ||
        r.title?.toLowerCase().includes(q) ||
        r.provider?.toLowerCase().includes(q);
      const matchType = resourceType === "all" || r.type === resourceType;
      const matchPricing = pricing === "all" || r.pricing === pricing;
      return matchSearch && matchType && matchPricing;
    });
  }, [resources, search, resourceType, pricing]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Certifications & Learning Resources
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          Discover industry-recognized certifications, courses, tutorials, and documentation.
        </p>
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { value: "certifications", label: `Certifications (${certifications.length})` },
          { value: "resources", label: `Learning Resources (${resources.length})` }
        ]}
      />

      <Card padding="p-4">
        <div className="grid sm:grid-cols-3 gap-3">
          <Input
            icon={Search}
            placeholder={
              tab === "certifications"
                ? "Search certifications or providers..."
                : "Search courses, tutorials, docs..."
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {tab === "resources" && (
            <>
              <Select
                value={resourceType}
                onChange={(e) => setResourceType(e.target.value)}
                options={[
                  { value: "all", label: "All Categories" },
                  ...RESOURCE_TYPES
                ]}
              />
              <Select
                value={pricing}
                onChange={(e) => setPricing(e.target.value)}
                options={[
                  { value: "all", label: "Free & Paid" },
                  { value: "free", label: "Free" },
                  { value: "paid", label: "Paid" },
                  { value: "freemium", label: "Freemium" }
                ]}
              />
            </>
          )}
        </div>
      </Card>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      ) : tab === "certifications" ? (
        filteredCerts.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCerts.map((cert) => (
              <Card key={cert._id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <Badge variant="teal">{cert.level || "Beginner"}</Badge>
                    {cert.cost !== undefined && (
                      <span className="text-xs font-medium text-[#64748B]">
                        {cert.cost === 0 ? "Free" : `$${cert.cost}`}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{cert.name}</h3>
                  <p className="text-xs font-medium text-[#2563EB] mt-0.5">{cert.provider}</p>
                  <p className="text-xs text-[#64748B] mt-2 line-clamp-3">
                    {cert.shortDescription || cert.description}
                  </p>
                </div>
                {cert.certificationUrl && (
                  <a
                    href={cert.certificationUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 pt-3 border-t border-[#E2E8F0] text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
                  >
                    Official Certification Page <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Award}
            title="No published certifications returned"
            description="Ensure /api/certifications/published is mounted on the backend or adjust your search filter."
          />
        )
      ) : filteredResources.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredResources.map((res) => (
            <Card key={res._id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <Badge variant="blue" className="capitalize">{res.type}</Badge>
                  {res.pricing && (
                    <Badge variant={res.pricing === "free" ? "teal" : "amber"} className="capitalize">
                      {res.pricing}
                    </Badge>
                  )}
                </div>
                <h3 className="text-base font-semibold text-slate-900">{res.title}</h3>
                <p className="text-xs text-[#64748B] mt-0.5">{res.provider}</p>
                <p className="text-xs text-[#64748B] mt-2 line-clamp-3">
                  {res.shortDescription || res.description}
                </p>
              </div>
              {res.resourceUrl && (
                <a
                  href={res.resourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 pt-3 border-t border-[#E2E8F0] text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
                >
                  Open Resource <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={BookOpen}
          title="No learning resources returned"
          description="Ensure /api/resources/published is mounted on the backend or adjust your filters."
        />
      )}
    </div>
  );
}
