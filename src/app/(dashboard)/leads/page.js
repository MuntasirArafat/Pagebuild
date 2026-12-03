"use client";

import { useCallback, useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Mail,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const PAGE_SIZES = [10, 25, 50];

export default function LeadsPage() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalFiltered: 0,
    totalLeads: 0,
    totalPages: 1,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchInput.trim();
      setDebouncedQuery((prev) => {
        if (prev !== trimmed) {
          setLoading(true);
          setPage(1);
        }
        return trimmed;
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchLeads = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (debouncedQuery) {
        params.set("q", debouncedQuery);
      }
      const res = await fetch(`/api/leads?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.leads)) {
        setLeads(data.leads);
      }
      if (data?.pagination) {
        setPagination(data.pagination);
        if (data.pagination.page !== page) {
          setPage(data.pagination.page);
        }
      }
    } catch {
      // ignore network error
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedQuery]);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (debouncedQuery) {
      params.set("q", debouncedQuery);
    }
    fetch(`/api/leads?${params.toString()}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (Array.isArray(data.leads)) {
          setLeads(data.leads);
        }
        if (data.pagination) {
          setPagination(data.pagination);
          if (data.pagination.page !== page) {
            setPage(data.pagination.page);
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, limit, debouncedQuery]);

  const changePage = (nextPage) => {
    if (nextPage === page) return;
    setLoading(true);
    setPage(nextPage);
  };

  const changeLimit = (nextLimit) => {
    if (nextLimit === limit) return;
    setLoading(true);
    setLimit(nextLimit);
    setPage(1);
  };

  const handleExportCsv = async () => {
    if (exporting || pagination.totalLeads === 0) return;
    setExporting(true);
    try {
      const res = await fetch("/api/leads?export=csv", { cache: "no-store" });
      if (!res.ok) {
        toast.error("Failed to export leads.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const dateSlug = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.download = `pagebuild-leads-${dateSlug}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success("Leads exported as CSV.");
    } catch {
      toast.error("Network error while exporting leads.");
    } finally {
      setExporting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!id || deletingId) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/leads?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        toast.error("Failed to delete lead.");
        return;
      }
      toast.success("Lead removed.");
      await fetchLeads();
    } catch {
      toast.error("Network error while deleting lead.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopyEmail = (id, email) => {
    navigator.clipboard?.writeText(email);
    setCopiedId(id);
    toast.success("Email copied.");
    setTimeout(() => setCopiedId(null), 1600);
  };

  const startItem =
    pagination.totalFiltered === 0 ? 0 : (pagination.page - 1) * limit + 1;
  const endItem = Math.min(pagination.page * limit, pagination.totalFiltered);

  const pageNumbers = [];
  const totalPages = pagination.totalPages || 1;
  const windowStart = Math.max(1, pagination.page - 2);
  const windowEnd = Math.min(totalPages, windowStart + 4);
  for (let p = Math.max(1, windowEnd - 4); p <= windowEnd; p++) {
    pageNumbers.push(p);
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-100 sm:text-[22px]">
              Leads &amp; Subscribers
            </h1>
            <Badge
              variant="secondary"
              className="border border-zinc-700 bg-zinc-800 text-xs font-semibold text-zinc-200 tabular-nums"
            >
              {pagination.totalLeads.toLocaleString()} total
            </Badge>
          </div>
          <p className="mt-0.5 text-sm text-zinc-400">
            View, search, and export emails captured from your portfolio newsletter and contact blocks.
          </p>
        </div>

        <Button
          type="button"
          onClick={handleExportCsv}
          disabled={exporting || pagination.totalLeads === 0}
          className="h-9 gap-1.5 bg-[#8CFF2F] text-xs font-semibold text-zinc-950 hover:bg-[#7CE822] disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{exporting ? "Exporting..." : "Export CSV"}</span>
        </Button>
      </div>

      {/* Search & Per-Page Controls */}
      <Card className="flex flex-col gap-4 rounded-xl border-zinc-800 bg-zinc-900/70 p-4 shadow-2xs sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <Input
              type="text"
              placeholder="Search by email..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="h-9 border-zinc-800 bg-zinc-950 pl-8.5 text-xs text-zinc-100 placeholder:text-zinc-500"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <span>Rows per page:</span>
            <div className="inline-flex rounded-md border border-zinc-800 bg-zinc-950 p-0.5">
              {PAGE_SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => changeLimit(sz)}
                  className={cn(
                    "rounded px-2 py-1 text-xs font-medium transition-colors tabular-nums",
                    limit === sz
                      ? "bg-zinc-800 text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  )}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Leads Table / List */}
        {loading ? (
          <div className="flex flex-col gap-2.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-11 w-full rounded-lg" />
            ))}
          </div>
        ) : leads.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-800 bg-zinc-950/50 py-12 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-800/80 text-zinc-400">
              <Mail className="h-4 w-4" />
            </div>
            <p className="text-sm font-medium text-zinc-200">
              {debouncedQuery ? "No matching leads found" : "No leads captured yet"}
            </p>
            <p className="max-w-sm text-xs text-zinc-500">
              {debouncedQuery
                ? "Try clearing your search filter to see all subscribers."
                : "Add a Newsletter / Email Contact block in the Visual Builder to start collecting visitor emails."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-zinc-800">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-800 bg-zinc-950 text-zinc-400">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Subscriber Email</th>
                  <th className="hidden px-4 py-2.5 font-medium sm:table-cell">
                    Source Handle
                  </th>
                  <th className="px-4 py-2.5 font-medium">Captured</th>
                  <th className="px-4 py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80 bg-zinc-900/50 text-zinc-200">
                {leads.map((lead) => {
                  const dateLabel = lead.createdAt
                    ? new Date(lead.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "—";
                  return (
                    <tr
                      key={lead.id}
                      className="transition-colors hover:bg-zinc-800/40"
                    >
                      <td className="px-4 py-3 font-medium text-zinc-100">
                        <div className="flex items-center gap-2">
                          <span className="truncate">{lead.email}</span>
                          <button
                            type="button"
                            onClick={() => handleCopyEmail(lead.id, lead.email)}
                            className="rounded p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
                            aria-label="Copy email"
                          >
                            {copiedId === lead.id ? (
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="hidden px-4 py-3 font-mono text-zinc-400 sm:table-cell">
                        {lead.username ? `@${lead.username}` : "—"}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-zinc-400 tabular-nums">
                        {dateLabel}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={deletingId === lead.id}
                          onClick={() => handleDelete(lead.id)}
                          className="inline-flex items-center justify-center rounded-md p-1.5 text-zinc-400 transition hover:bg-rose-500/15 hover:text-rose-400 disabled:opacity-40"
                          aria-label="Delete lead"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        {pagination.totalFiltered > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-zinc-800/80 pt-3 text-xs text-zinc-400 sm:flex-row">
            <span className="tabular-nums">
              Showing <strong className="text-zinc-200">{startItem}</strong>–
              <strong className="text-zinc-200">{endItem}</strong> of{" "}
              <strong className="text-zinc-200">
                {pagination.totalFiltered.toLocaleString()}
              </strong>{" "}
              {pagination.totalFiltered === 1 ? "lead" : "leads"}
            </span>

            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pagination.page <= 1 || loading}
                onClick={() => changePage(Math.max(1, page - 1))}
                className="h-7 gap-1 border-zinc-800 bg-zinc-950 px-2.5 text-xs text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </Button>

              {pageNumbers.map((num) => (
                <button
                  key={num}
                  type="button"
                  disabled={loading}
                  onClick={() => changePage(num)}
                  className={cn(
                    "flex h-7 min-w-7 items-center justify-center rounded-md border px-2 text-xs font-medium transition-colors tabular-nums",
                    num === pagination.page
                      ? "border-[#8CFF2F] bg-[#8CFF2F] font-semibold text-zinc-950"
                      : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                  )}
                >
                  {num}
                </button>
              ))}

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pagination.page >= totalPages || loading}
                onClick={() => changePage(Math.min(totalPages, page + 1))}
                className="h-7 gap-1 border-zinc-800 bg-zinc-950 px-2.5 text-xs text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
