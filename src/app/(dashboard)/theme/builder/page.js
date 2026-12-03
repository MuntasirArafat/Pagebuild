"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  Monitor,
  Tablet,
  Smartphone,
  Eye,
  EyeOff,
  Check,
  Search,
  Type,
  AlignLeft,
  Image as ImageIcon,
  MousePointerClick,
  Video,
  Music,
  Globe,
  Megaphone,
  Quote,
  Minus,
  MoveVertical,
  Sparkles,
  List,
  Hash,
  FolderKanban,
  ChevronDown,
  GripVertical,
  Trash2,
  Copy,
  Plus,
  Folder,
  LayoutGrid,
  Layers,
  User,
  Wrench,
  BriefcaseBusiness,
  Mail,
  Sun,
  Code2,
  Undo2,
  Redo2,
  ArrowUp,
  ArrowDown,
  Upload,
  Loader2,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DEFAULT_BUILDER_STATE,
  FONT_FAMILY_MAP,
  getBuilderSnapshot,
  subscribeBuilder,
  SectionRenderer,
  normalizeGridColumns,
  normalizeColWidths,
} from "@/components/custom-profile-theme";
import {
  LucideIconPickerDialog,
  DynamicLucideIcon,
} from "@/components/lucide-icon-picker";
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";
import { cn } from "@/lib/utils";

let sectionSeq = 1;
const createSectionId = () =>
  `sec-${sectionSeq++}-${Math.random().toString(36).slice(2, 7)}`;
const createItemId = () => `item-${Math.random().toString(36).slice(2, 8)}`;

const ELEMENTS_PALETTE = [
  {
    type: "heading",
    label: "Heading",
    Icon: Type,
    defaultTitle: "New Heading",
    defaultSubtitle: "Add a supporting subtitle here.",
  },
  {
    type: "text",
    label: "Text Editor",
    Icon: AlignLeft,
    defaultTitle: "",
    defaultSubtitle:
      "Write a clean description about your work, product, or engineering philosophy.",
  },
  {
    type: "image",
    label: "Image",
    Icon: ImageIcon,
    defaultTitle: "Featured Image",
  },
  {
    type: "button",
    label: "Button",
    Icon: MousePointerClick,
    defaultTitle: "Get Started",
    href: "https://",
  },
  {
    type: "video",
    label: "Video",
    Icon: Video,
    defaultTitle: "Product Demo Video",
  },
  {
    type: "audio",
    label: "Audio / MP3",
    Icon: Music,
    defaultTitle: "Audio Track",
    defaultSubtitle: "Episode or demo audio",
  },
  {
    type: "grid",
    label: "Grid",
    Icon: LayoutGrid,
    defaultTitle: "",
    columns: 2,
  },
  {
    type: "embed",
    label: "Embed URL",
    Icon: Globe,
    defaultTitle: "Embedded Widget",
  },
  {
    type: "divider",
    label: "Divider",
    Icon: Minus,
    defaultTitle: "",
  },
  {
    type: "spacer",
    label: "Spacer",
    Icon: MoveVertical,
    defaultTitle: "",
    spacerHeight: 32,
  },
  {
    type: "icon",
    label: "Icon",
    Icon: Sparkles,
    defaultTitle: "",
  },
  {
    type: "list",
    label: "List",
    Icon: List,
    defaultTitle: "Highlights",
  },
  {
    type: "counter",
    label: "Counter",
    Icon: Hash,
    defaultTitle: "",
    columns: 3,
  },
  {
    type: "tabs",
    label: "Tabs",
    Icon: FolderKanban,
    defaultTitle: "",
  },
  {
    type: "accordion",
    label: "Accordion",
    Icon: ChevronDown,
    defaultTitle: "FAQ",
  },
  {
    type: "callout",
    label: "CTA Banner",
    Icon: Megaphone,
    defaultTitle: "Let's work together",
    defaultSubtitle: "Available for product engineering, MVPs, and consulting.",
    buttonText: "Get in Touch",
  },
  {
    type: "testimonial",
    label: "Testimonial",
    Icon: Quote,
    defaultTitle: "Alex Chen",
    defaultSubtitle:
      "“Shipped our entire V1 ahead of schedule with rock-solid quality.”",
    authorRole: "Founder, Acme Labs",
  },
  {
    type: "theme-toggle",
    label: "Theme Switch",
    Icon: Sun,
    defaultTitle: "",
  },
  {
    type: "custom-code",
    label: "Custom Code",
    Icon: Code2,
    defaultTitle: "",
    customHtml: `<div style="padding: 16px; border: 1px solid #e4e4e7; border-radius: 12px; text-align: center;">\n  <strong style="font-size: 14px;">Custom Developer Block</strong>\n  <p style="font-size: 12px; color: #71717a; margin-top: 4px;">Edit HTML directly in the Content tab.</p>\n</div>`,
  },
];

const BLOCKS_PALETTE = [
  {
    type: "hero",
    label: "Profile Header",
    Icon: User,
    defaultTitle: "",
    defaultSubtitle: "",
  },
  {
    type: "projects",
    label: "Projects Grid",
    Icon: FolderKanban,
    defaultTitle: "Projects",
    columns: 2,
  },
  {
    type: "skills",
    label: "Skills & Stack",
    Icon: Wrench,
    defaultTitle: "Skills",
  },
  {
    type: "experience",
    label: "Experience",
    Icon: BriefcaseBusiness,
    defaultTitle: "Experience",
  },
  {
    type: "github",
    label: "GitHub Activity",
    Icon: FaGithub,
    defaultTitle: "GitHub",
  },
  {
    type: "socials",
    label: "Social Links",
    Icon: Sparkles,
    defaultTitle: "Socials",
  },
  {
    type: "features",
    label: "Features Grid",
    Icon: LayoutGrid,
    defaultTitle: "What I Build",
    defaultSubtitle: "End-to-end product engineering from idea to launch.",
    columns: 3,
  },
  {
    type: "newsletter",
    label: "Email Contact",
    Icon: Mail,
    defaultTitle: "Stay in Touch",
  },
];

const GRID_RATIO_PRESETS = {
  2: [
    { label: "50 / 50", widths: [50, 50] },
    { label: "33 / 67", widths: [33.33, 66.67] },
    { label: "67 / 33", widths: [66.67, 33.33] },
    { label: "25 / 75", widths: [25, 75] },
    { label: "75 / 25", widths: [75, 25] },
  ],
  3: [
    { label: "33 / 33 / 33", widths: [33.33, 33.33, 33.34] },
    { label: "50 / 25 / 25", widths: [50, 25, 25] },
    { label: "25 / 50 / 25", widths: [25, 50, 25] },
    { label: "25 / 25 / 50", widths: [25, 25, 50] },
  ],
  4: [{ label: "25 / 25 / 25 / 25", widths: [25, 25, 25, 25] }],
};

function cloneSectionDeep(sec) {
  const cloned = { ...sec, id: createSectionId() };
  if (sec.type === "grid") {
    const cols = normalizeGridColumns(sec);
    cloned.columnsData = cols.map((col) =>
      col.map((child) => cloneSectionDeep(child))
    );
    delete cloned.slots;
  }
  if (Array.isArray(sec.listItems)) {
    cloned.listItems = sec.listItems.map((it) =>
      typeof it === "string"
        ? { id: createItemId(), text: it }
        : { ...it, id: createItemId() }
    );
  }
  if (Array.isArray(sec.metrics)) {
    cloned.metrics = sec.metrics.map((m) => ({ ...m, id: createItemId() }));
  }
  if (Array.isArray(sec.tabItems)) {
    cloned.tabItems = sec.tabItems.map((t) => ({ ...t, id: createItemId() }));
  }
  if (Array.isArray(sec.faqItems)) {
    cloned.faqItems = sec.faqItems.map((q) => ({ ...q, id: createItemId() }));
  }
  if (Array.isArray(sec.featureItems)) {
    cloned.featureItems = sec.featureItems.map((f) => ({
      ...f,
      id: createItemId(),
    }));
  }
  return cloned;
}

export default function VisualPageBuilder() {
  const builderState = useSyncExternalStore(
    subscribeBuilder,
    getBuilderSnapshot,
    () => DEFAULT_BUILDER_STATE
  );

  const [device, setDevice] = useState("desktop"); // desktop | tablet | mobile
  const [canvasPreviewMode, setCanvasPreviewMode] = useState(false);
  const [inspectorMode, setInspectorMode] = useState("element"); // element | layers | site
  const [inspectorTab, setInspectorTab] = useState("content"); // content | style | advanced
  const [paletteTab, setPaletteTab] = useState("elements"); // elements | blocks
  const [mobileDrawer, setMobileDrawer] = useState(null); // null | 'inspector' | 'palette'
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState(
    builderState.sections[0]?.id || null
  );
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [uploadingField, setUploadingField] = useState(null);

  const [userData, setUserData] = useState({
    username: "",
    displayName: "",
    profile: null,
    projects: [],
  });

  // Undo / Redo history stacks
  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);

  // Drag & Drop state
  const dragRef = useRef(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [dropActive, setDropActive] = useState(false);
  const [draggableSectionId, setDraggableSectionId] = useState(null);

  const [iconPickerTarget, setIconPickerTarget] = useState(null); // null | { kind: 'section' } | { kind: 'feature', index }
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/profile")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setUserData({
          username: data.user?.username || data.profile?.username || "",
          displayName: data.profile?.displayName || data.user?.name || "",
          profile: data.profile || null,
          projects: Array.isArray(data.projects) ? data.projects : [],
        });
        if (
          data?.profile?.customThemeConfig &&
          Array.isArray(data.profile.customThemeConfig.sections) &&
          data.profile.customThemeConfig.sections.length > 0
        ) {
          localStorage.setItem(
            "indiedevs_builder_state",
            JSON.stringify(data.profile.customThemeConfig)
          );
          window.dispatchEvent(new Event("indiedevs-builder-change"));
        } else {
          // First-time user in builder: load clean demo starter page instead of any stale localStorage
          localStorage.setItem(
            "indiedevs_builder_state",
            JSON.stringify(DEFAULT_BUILDER_STATE)
          );
          window.dispatchEvent(new Event("indiedevs-builder-change"));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const writeSnapshot = useCallback((next) => {
    localStorage.setItem("indiedevs_builder_state", JSON.stringify(next));
    localStorage.setItem("indiedevs_profile_theme", "custom");
    window.dispatchEvent(new Event("indiedevs-builder-change"));
    window.dispatchEvent(new Event("indiedevs-theme-change"));
  }, []);

  const saveState = useCallback(
    (next, recordHistory = true) => {
      if (recordHistory) {
        const currentSnap = getBuilderSnapshot();
        setPast((prev) => [...prev.slice(-39), currentSnap]);
        setFuture([]);
      }
      setHasUnsavedChanges(true);
      writeSnapshot(next);
    },
    [writeSnapshot]
  );

  const handleUndo = useCallback(() => {
    setPast((prevPast) => {
      if (prevPast.length === 0) return prevPast;
      const previous = prevPast[prevPast.length - 1];
      const currentSnap = getBuilderSnapshot();
      setFuture((f) => [currentSnap, ...f.slice(0, 39)]);
      writeSnapshot(previous);
      setHasUnsavedChanges(true);
      return prevPast.slice(0, -1);
    });
  }, [writeSnapshot]);

  const handleRedo = useCallback(() => {
    setFuture((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture;
      const [nextSnap, ...rest] = prevFuture;
      const currentSnap = getBuilderSnapshot();
      setPast((p) => [...p.slice(-39), currentSnap]);
      writeSnapshot(nextSnap);
      setHasUnsavedChanges(true);
      return rest;
    });
  }, [writeSnapshot]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      const isEditingText =
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        document.activeElement?.isContentEditable;
      if (isEditingText) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo]);

  // Locate selected section OR nested grid child (plus parent info)
  const findSelectionMeta = () => {
    for (const sec of builderState.sections) {
      if (sec.id === selectedId) {
        return { section: sec, parentGrid: null, colIdx: null };
      }
      if (sec.type === "grid") {
        const cols = normalizeGridColumns(sec);
        for (let cIdx = 0; cIdx < cols.length; cIdx += 1) {
          const found = cols[cIdx].find((c) => c && c.id === selectedId);
          if (found) {
            return { section: found, parentGrid: sec, colIdx: cIdx };
          }
        }
      }
    }
    if (builderState.sections[0]) {
      return {
        section: builderState.sections[0],
        parentGrid: null,
        colIdx: null,
      };
    }
    return { section: null, parentGrid: null, colIdx: null };
  };

  const {
    section: selectedSection,
    parentGrid,
    colIdx: parentColIdx,
  } = findSelectionMeta();

  const updateSectionById = (id, patch) => {
    const nextSections = builderState.sections.map((s) => {
      if (s.id === id) {
        const merged = { ...s, ...patch };
        if (s.type === "grid" && patch.columns !== undefined) {
          const nextCount = Math.max(1, Math.min(4, Number(patch.columns) || 2));
          merged.columns = nextCount;
          merged.columnsData = normalizeGridColumns({
            ...s,
            columns: nextCount,
          });
          merged.colWidths = normalizeColWidths(nextCount, null);
          delete merged.slots;
        }
        return merged;
      }
      if (s.type === "grid") {
        const cols = normalizeGridColumns(s);
        let touched = false;
        const nextCols = cols.map((col) =>
          col.map((c) => {
            if (c && c.id === id) {
              touched = true;
              return { ...c, ...patch };
            }
            return c;
          })
        );
        if (touched) {
          const copy = { ...s, columnsData: nextCols };
          delete copy.slots;
          return copy;
        }
      }
      return s;
    });
    saveState({ ...builderState, sections: nextSections });
  };

  const updateSelected = (patch) => {
    if (!selectedSection) return;
    updateSectionById(selectedSection.id, patch);
  };

  const createSectionObject = (item) => {
    const colCount = item.columns || (item.type === "grid" ? 2 : 1);
    return {
      id: createSectionId(),
      type: item.type,
      name: item.label,
      title: item.defaultTitle ?? "",
      subtitle: item.defaultSubtitle ?? "",
      href: item.href || "",
      buttonText: item.buttonText || "",
      authorRole: item.authorRole || "",
      spacerHeight: item.spacerHeight || 32,
      columns: colCount,
      align: item.align || "left",
      contentWidth: "boxed",
      bgColor: "",
      paddingTop: item.type === "divider" || item.type === "spacer" ? 8 : 14,
      paddingBottom: item.type === "divider" || item.type === "spacer" ? 8 : 14,
      visibleDesktop: true,
      visibleTablet: true,
      visibleMobile: true,
      customHtml: item.customHtml || "",
      columnsData:
        item.type === "grid"
          ? Array.from({ length: colCount }, () => [])
          : undefined,
      colWidths:
        item.type === "grid" ? normalizeColWidths(colCount, null) : undefined,
      gridGap: item.type === "grid" ? 16 : undefined,
    };
  };

  const addItemToCanvas = (item, insertIndex = null) => {
    // If a Grid is currently selected and user clicks a non-grid item, insert at canvas root cleanly
    const newSec = createSectionObject(item);
    const next = [...builderState.sections];
    if (insertIndex !== null && insertIndex >= 0) {
      next.splice(insertIndex, 0, newSec);
    } else {
      next.push(newSec);
    }
    saveState({ ...builderState, sections: next });
    setSelectedId(newSec.id);
    setInspectorMode("element");
  };

  const resetDragState = () => {
    dragRef.current = null;
    setDragOverIndex(null);
    setDropActive(false);
    setDraggableSectionId(null);
  };

  const handleDropIntoSlot = (gridId, colIdx) => {
    const payload = dragRef.current;
    if (!payload) return;

    let newChild = null;
    let nextSections = [...builderState.sections];

    if (payload.kind === "new") {
      if (payload.item.type === "grid") {
        toast.error("Grids cannot be nested inside another grid.");
        resetDragState();
        return;
      }
      newChild = createSectionObject(payload.item);
    } else if (payload.kind === "reorder") {
      const moved = nextSections[payload.index];
      if (!moved || moved.id === gridId || moved.type === "grid") {
        resetDragState();
        return;
      }
      newChild = moved;
      nextSections = nextSections.filter((_, i) => i !== payload.index);
    }

    if (!newChild) {
      resetDragState();
      return;
    }

    nextSections = nextSections.map((s) => {
      if (s.id !== gridId) return s;
      const cols = normalizeGridColumns(s);
      const safeIdx = Math.max(0, Math.min(cols.length - 1, colIdx));
      cols[safeIdx] = [...cols[safeIdx], newChild];
      const updated = { ...s, columnsData: cols };
      delete updated.slots;
      return updated;
    });

    saveState({ ...builderState, sections: nextSections });
    setSelectedId(newChild.id);
    setInspectorMode("element");
    resetDragState();
  };

  const handleUpdateChild = (gridId, colIdx, patch, childId) => {
    const nextSections = builderState.sections.map((s) => {
      if (s.id !== gridId) return s;
      const cols = normalizeGridColumns(s);
      if (cols[colIdx]) {
        cols[colIdx] = cols[colIdx].map((c) =>
          c && c.id === childId ? { ...c, ...patch } : c
        );
      }
      const updated = { ...s, columnsData: cols };
      delete updated.slots;
      return updated;
    });
    saveState({ ...builderState, sections: nextSections });
  };

  const handleDeleteChild = (gridId, colIdx, childId) => {
    const nextSections = builderState.sections.map((s) => {
      if (s.id !== gridId) return s;
      const cols = normalizeGridColumns(s);
      if (cols[colIdx]) {
        cols[colIdx] = cols[colIdx].filter((c) => c && c.id !== childId);
      }
      const updated = { ...s, columnsData: cols };
      delete updated.slots;
      return updated;
    });
    saveState({ ...builderState, sections: nextSections });
    if (selectedId === childId) {
      setSelectedId(gridId);
    }
  };

  const handleMoveChild = (gridId, colIdx, itemIdx, delta) => {
    const nextSections = builderState.sections.map((s) => {
      if (s.id !== gridId) return s;
      const cols = normalizeGridColumns(s);
      const list = [...(cols[colIdx] || [])];
      const targetIdx = itemIdx + delta;
      if (targetIdx < 0 || targetIdx >= list.length) return s;
      const [moved] = list.splice(itemIdx, 1);
      list.splice(targetIdx, 0, moved);
      cols[colIdx] = list;
      const updated = { ...s, columnsData: cols };
      delete updated.slots;
      return updated;
    });
    saveState({ ...builderState, sections: nextSections });
  };

  const handleDuplicateChild = (gridId, colIdx, childId) => {
    let newCopyId = null;
    const nextSections = builderState.sections.map((s) => {
      if (s.id !== gridId) return s;
      const cols = normalizeGridColumns(s);
      const list = [...(cols[colIdx] || [])];
      const idx = list.findIndex((c) => c && c.id === childId);
      if (idx === -1) return s;
      const copy = cloneSectionDeep(list[idx]);
      newCopyId = copy.id;
      list.splice(idx + 1, 0, copy);
      cols[colIdx] = list;
      const updated = { ...s, columnsData: cols };
      delete updated.slots;
      return updated;
    });
    saveState({ ...builderState, sections: nextSections });
    if (newCopyId) setSelectedId(newCopyId);
  };

  const handleDropOnSection = (targetIndex) => {
    const payload = dragRef.current;
    if (!payload) return;
    if (payload.kind === "new") {
      addItemToCanvas(payload.item, targetIndex);
    } else if (payload.kind === "reorder" && payload.index !== targetIndex) {
      const next = [...builderState.sections];
      const [moved] = next.splice(payload.index, 1);
      const adjustedIndex =
        payload.index < targetIndex ? targetIndex - 1 : targetIndex;
      next.splice(adjustedIndex, 0, moved);
      saveState({ ...builderState, sections: next });
    }
    resetDragState();
  };

  const handleDropOnZone = () => {
    const payload = dragRef.current;
    if (!payload) return;
    if (payload.kind === "new") {
      addItemToCanvas(payload.item);
    } else if (payload.kind === "reorder") {
      const next = [...builderState.sections];
      const [moved] = next.splice(payload.index, 1);
      next.push(moved);
      saveState({ ...builderState, sections: next });
    }
    resetDragState();
  };

  const moveSection = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= builderState.sections.length) return;
    const next = [...builderState.sections];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    saveState({ ...builderState, sections: next });
  };

  const duplicateSection = (sec) => {
    const copy = cloneSectionDeep(sec);
    const idx = builderState.sections.findIndex((s) => s.id === sec.id);
    const next = [...builderState.sections];
    next.splice(idx + 1, 0, copy);
    saveState({ ...builderState, sections: next });
    setSelectedId(copy.id);
  };

  const deleteSection = (id) => {
    const next = builderState.sections.filter((s) => s.id !== id);
    saveState({ ...builderState, sections: next });
    if (selectedId === id) {
      setSelectedId(next[0]?.id || null);
    }
  };

  const uploadMediaFile = async (file, fieldKey, onUrl) => {
    if (!file) return;
    setUploadingField(fieldKey);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "builder");
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.url) {
        onUrl(data.url);
        toast.success("Uploaded");
        return;
      }
      toast.error(data?.error || "Upload failed. Check settings or paste an external URL.");
    } catch {
      toast.error("Network error while uploading file.");
    } finally {
      setUploadingField(null);
    }
  };

  const handlePublish = async () => {
    if (publishing) return;
    setPublishing(true);
    writeSnapshot(builderState);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme: "custom",
          customThemeConfig: builderState,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || "Failed to publish custom theme.");
        return;
      }
      setHasUnsavedChanges(false);
      setPublished(true);
      toast.success("Custom theme published to your live portfolio.");
      setTimeout(() => setPublished(false), 2000);
    } catch {
      toast.error("Network error while publishing theme.");
    } finally {
      setPublishing(false);
    }
  };

  const activePalette = (
    paletteTab === "elements" ? ELEMENTS_PALETTE : BLOCKS_PALETTE
  ).filter((el) =>
    el.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const canvasMaxWidth =
    device === "mobile"
      ? "max-w-[390px]"
      : device === "tablet"
        ? "max-w-[768px]"
        : "max-w-[920px]";

  const isDark = builderState.surface === "dark";
  const previewHref = `/${encodeURIComponent(userData.username || "demo")}?theme=custom&preview=1`;

  const isHiddenOnActiveDevice = (sec) => {
    if (device === "mobile") return sec.visibleMobile === false;
    if (device === "tablet") return sec.visibleTablet === false;
    return sec.visibleDesktop === false;
  };

  // Determine which generic fields apply to the selected element
  const secType = selectedSection?.type || "";
  const showGenericTitle = [
    "heading",
    "button",
    "list",
    "accordion",
    "projects",
    "skills",
    "experience",
    "github",
    "newsletter",
    "features",
    "callout",
    "testimonial",
    "audio",
  ].includes(secType);

  const showGenericSubtitle = [
    "heading",
    "text",
    "features",
    "callout",
    "testimonial",
    "audio",
  ].includes(secType);

  const showColumnsSelect = ["projects", "counter", "features"].includes(
    secType
  );
  const showAlignSelect = [
    "heading",
    "text",
    "button",
    "icon",
    "image",
    "socials",
    "theme-toggle",
    "features",
  ].includes(secType);

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#F5F5F7] text-zinc-900">
      {/* Top Builder Toolbar */}
      <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-zinc-200 bg-white px-3 sm:px-4">
        <div className="flex items-center gap-2.5">
          <Link
            href="/theme"
            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-900"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back to Themes</span>
          </Link>
          {hasUnsavedChanges && (
            <span className="hidden rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 border border-amber-200 md:inline-block">
              Draft changes
            </span>
          )}
        </div>

        {/* Center Controls: Undo/Redo + Responsive Switcher + Canvas Preview */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-0.5 rounded-md border border-zinc-200 bg-zinc-50 p-0.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={past.length === 0}
              title="Undo (Cmd+Z)"
              aria-label="Undo"
              className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-600 transition-colors hover:bg-white hover:text-zinc-900 disabled:opacity-35"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={future.length === 0}
              title="Redo (Cmd+Shift+Z)"
              aria-label="Redo"
              className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-600 transition-colors hover:bg-white hover:text-zinc-900 disabled:opacity-35"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-0.5 rounded-md border border-zinc-200 bg-zinc-50 p-0.5">
            {[
              { id: "desktop", Icon: Monitor, label: "Desktop" },
              { id: "tablet", Icon: Tablet, label: "Tablet" },
              { id: "mobile", Icon: Smartphone, label: "Mobile" },
            ].map(({ id, Icon, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setDevice(id)}
                aria-label={label}
                title={label}
                className={cn(
                  "flex h-7 w-8 items-center justify-center rounded-md transition-colors",
                  device === id
                    ? "bg-white text-zinc-900 shadow-2xs"
                    : "text-zinc-500 hover:text-zinc-900"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setCanvasPreviewMode((v) => !v)}
            title="Toggle clean canvas preview"
            className={cn(
              "hidden h-8 items-center gap-1 rounded-md border px-2.5 text-xs font-medium transition-colors sm:inline-flex",
              canvasPreviewMode
                ? "border-[#8CFF2F] bg-[#8CFF2F]/25 font-medium text-zinc-950"
                : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
            )}
          >
            {canvasPreviewMode ? (
              <EyeOff className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
            <span className="hidden lg:inline">
              {canvasPreviewMode ? "Edit Mode" : "Test Canvas"}
            </span>
          </button>
        </div>

        {/* Right Actions: Mobile Drawers + Live Preview + Publish */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              setMobileDrawer((m) => (m === "inspector" ? null : "inspector"))
            }
            className="inline-flex h-8 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 text-xs font-medium text-zinc-700 md:hidden"
            aria-label="Toggle Inspector"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() =>
              setMobileDrawer((m) => (m === "palette" ? null : "palette"))
            }
            className="inline-flex h-8 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 text-xs font-medium text-zinc-700 lg:hidden"
            aria-label="Add Elements"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Add</span>
          </button>

          <Link
            href={previewHref}
            target="_blank"
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 sm:px-3"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Preview</span>
          </Link>
          <Button
            size="sm"
            disabled={publishing}
            onClick={handlePublish}
            className="h-8 gap-1.5 rounded-md bg-[#8CFF2F] px-3.5 text-xs font-semibold text-zinc-950 hover:bg-[#7CE822]"
          >
            {publishing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : published ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Published</span>
              </>
            ) : (
              <span>Publish</span>
            )}
          </Button>
        </div>
      </header>

      {/* 3-Pane Workspace */}
      <div className="relative flex min-h-0 flex-1">
        {/* Left Inspector Panel */}
        <aside
          className={cn(
            "w-[284px] shrink-0 flex-col justify-between border-r border-zinc-200 bg-white",
            mobileDrawer === "inspector"
              ? "fixed inset-y-12 left-0 z-40 flex shadow-xl md:static md:shadow-none"
              : "hidden md:flex"
          )}
        >
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            <div className="flex items-center justify-between gap-2 border-b border-zinc-100 px-3 py-2.5">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-zinc-900">
                  {inspectorMode === "site"
                    ? "Global Settings"
                    : inspectorMode === "layers"
                      ? "Layers"
                      : "Edit Element"}
                </div>
                <div className="truncate text-[11px] text-zinc-400">
                  {inspectorMode === "site"
                    ? "Site fonts & background"
                    : inspectorMode === "layers"
                      ? `${builderState.sections.length} sections on page`
                      : selectedSection?.name || "Select a block"}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-0.5 rounded-md border border-zinc-200 bg-zinc-50 p-0.5 text-[11px] font-medium">
                {[
                  { id: "element", label: "Edit" },
                  { id: "layers", label: "Layers" },
                  { id: "site", label: "Global" },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setInspectorMode(m.id)}
                    className={cn(
                      "rounded-md px-2 py-1 transition-colors",
                      inspectorMode === m.id
                        ? "bg-white font-semibold text-zinc-950 shadow-2xs"
                        : "text-zinc-500 hover:text-zinc-900"
                    )}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Parent Grid Breadcrumb when a nested child is selected */}
            {inspectorMode === "element" && parentGrid && (
              <div className="flex items-center justify-between border-b border-zinc-100 bg-[#8CFF2F]/15 px-3 py-1.5 text-[11px]">
                <span className="truncate font-medium text-zinc-600">
                  Inside Grid · Col {(parentColIdx ?? 0) + 1}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedId(parentGrid.id)}
                  className="shrink-0 font-semibold text-zinc-950 underline decoration-[#8CFF2F] decoration-2 underline-offset-2"
                >
                  Select Grid
                </button>
              </div>
            )}

            {inspectorMode === "layers" ? (
              <div className="flex flex-col gap-1.5 p-3 text-xs">
                {builderState.sections.length === 0 && (
                  <p className="py-6 text-center text-zinc-400">
                    Canvas is empty. Add an element from the right sidebar.
                  </p>
                )}
                {builderState.sections.map((sec, idx) => {
                  const active = selectedSection?.id === sec.id;
                  const gridCols =
                    sec.type === "grid" ? normalizeGridColumns(sec) : null;
                  return (
                    <div
                      key={sec.id}
                      className="flex flex-col gap-1 rounded-lg border border-zinc-200/80 bg-zinc-50/50 p-1.5"
                    >
                      <div
                        onClick={() => {
                          setSelectedId(sec.id);
                          setInspectorMode("element");
                        }}
                        className={cn(
                          "flex cursor-pointer items-center justify-between gap-1.5 rounded-md px-2 py-1.5 transition-colors",
                          active
                            ? "bg-[#8CFF2F] font-semibold text-zinc-950"
                            : "hover:bg-white text-zinc-700"
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-1.5 truncate font-medium">
                          <Layers className="h-3 w-3 shrink-0 opacity-70" />
                          <span className="truncate">
                            {sec.name || sec.type}
                          </span>
                        </span>
                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveSection(idx, -1);
                            }}
                            disabled={idx === 0}
                            className="p-0.5 opacity-75 hover:opacity-100 disabled:opacity-25"
                            title="Move up"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveSection(idx, 1);
                            }}
                            disabled={idx === builderState.sections.length - 1}
                            className="p-0.5 opacity-75 hover:opacity-100 disabled:opacity-25"
                            title="Move down"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteSection(sec.id);
                            }}
                            className="p-0.5 opacity-75 hover:text-red-400 hover:opacity-100"
                            title="Delete"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      {gridCols && (
                        <div className="flex flex-col gap-1 pl-3">
                          {gridCols.map((col, cIdx) => (
                            <div key={cIdx} className="flex flex-col gap-0.5">
                              <span className="px-1 text-[10px] font-medium text-zinc-400">
                                Column {cIdx + 1} ({col.length})
                              </span>
                              {col.map((child) => (
                                <button
                                  key={child.id}
                                  type="button"
                                  onClick={() => {
                                    setSelectedId(child.id);
                                    setInspectorMode("element");
                                  }}
                                  className={cn(
                                    "flex items-center justify-between rounded-md px-2 py-1 text-left text-[11px]",
                                    selectedSection?.id === child.id
                                      ? "bg-[#8CFF2F]/25 font-semibold text-zinc-950"
                                      : "text-zinc-600 hover:bg-white"
                                  )}
                                >
                                  <span className="truncate">
                                    {child.name || child.type}
                                  </span>
                                </button>
                              ))}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : inspectorMode === "site" ? (
              <div className="flex flex-col gap-4 p-4 text-xs">
                <div className="flex flex-col gap-2">
                  <span className="font-medium text-zinc-700">Site Font</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: "sans", label: "Sans (Inter)" },
                      { id: "serif", label: "Serif" },
                      { id: "mono", label: "Mono" },
                      { id: "system", label: "System UI" },
                    ].map((f) => {
                      const current = builderState.fontFamily || "sans";
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() =>
                            saveState({ ...builderState, fontFamily: f.id })
                          }
                          className={cn(
                            "rounded-md border py-1.5 text-xs font-medium transition-colors",
                            current === f.id
                              ? "border-[#8CFF2F] bg-[#8CFF2F]/25 font-medium text-zinc-950"
                              : "border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                          )}
                        >
                          {f.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="font-medium text-zinc-700">Page Surface</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: "light", label: "White" },
                      { id: "gray", label: "Gray" },
                      { id: "dark", label: "Dark" },
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() =>
                          saveState({ ...builderState, surface: s.id })
                        }
                        className={cn(
                          "rounded-md border py-1.5 text-xs font-medium",
                          builderState.surface === s.id
                            ? "border-[#8CFF2F] bg-[#8CFF2F]/25 font-medium text-zinc-950"
                            : "border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                        )}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex justify-between">
                    <span className="font-medium text-zinc-700">
                      Max Content Width
                    </span>
                    <span className="text-zinc-400">
                      {builderState.maxContainerWidth || 920}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={640}
                    max={1200}
                    step={20}
                    value={builderState.maxContainerWidth || 920}
                    onChange={(e) =>
                      saveState({
                        ...builderState,
                        maxContainerWidth: Number(e.target.value),
                      })
                    }
                    className="accent-[#8CFF2F]"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-zinc-700">
                      Full Background Color
                    </span>
                    {builderState.pageBgColor && (
                      <button
                        type="button"
                        onClick={() =>
                          saveState({ ...builderState, pageBgColor: "" })
                        }
                        className="text-[11px] text-zinc-400 hover:text-zinc-700"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={builderState.pageBgColor || "#ffffff"}
                      onChange={(e) =>
                        saveState({
                          ...builderState,
                          pageBgColor: e.target.value,
                        })
                      }
                      aria-label="Pick full background color"
                      className="h-7 w-8 cursor-pointer rounded-md border border-zinc-200 bg-white p-0.5"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "#ffffff",
                        "#f5f5f7",
                        "#eff6ff",
                        "#ecfdf5",
                        "#fefce8",
                        "#09090b",
                      ].map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() =>
                            saveState({ ...builderState, pageBgColor: hex })
                          }
                          className={cn(
                            "h-6 w-6 rounded-md border",
                            builderState.pageBgColor === hex
                              ? "border-[#8CFF2F] ring-2 ring-[#8CFF2F]/40"
                              : "border-zinc-300"
                          )}
                          style={{ backgroundColor: hex }}
                          aria-label={`Page background ${hex}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-zinc-700">
                      Background Image
                    </span>
                    {builderState.pageBgImage && (
                      <button
                        type="button"
                        onClick={() =>
                          saveState({ ...builderState, pageBgImage: "" })
                        }
                        className="text-[11px] text-red-500 hover:text-red-600"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <Input
                    placeholder="https://... or /images/sky-clouds.jpg"
                    value={builderState.pageBgImage || ""}
                    onChange={(e) =>
                      saveState({
                        ...builderState,
                        pageBgImage: e.target.value,
                      })
                    }
                    className="h-8 text-xs"
                  />
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        saveState({
                          ...builderState,
                          pageBgImage: "/images/sky-clouds.jpg",
                        })
                      }
                      className="flex-1 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1.5 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100"
                    >
                      Sky Clouds
                    </button>
                    <label className="flex-1 cursor-pointer rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1.5 text-center text-[11px] font-medium text-zinc-700 hover:bg-zinc-100">
                      {uploadingField === "page-bg" ? "Uploading..." : "Upload"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          uploadMediaFile(file, "page-bg", (url) =>
                            saveState({ ...builderState, pageBgImage: url })
                          );
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="border-t border-zinc-200 pt-3">
                  <button
                    type="button"
                    onClick={() => setResetConfirmOpen(true)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-md border border-red-200 bg-red-50/60 py-2 text-xs font-medium text-red-600 hover:bg-red-100/70"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset to Default Starter</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Content | Style | Advanced Tabs */}
                <div className="grid grid-cols-3 border-b border-zinc-200 text-xs font-medium">
                  {["content", "style", "advanced"].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setInspectorTab(tab)}
                      className={cn(
                        "border-b-2 py-2.5 capitalize transition-colors",
                        inspectorTab === tab
                          ? "border-[#8CFF2F] font-semibold text-zinc-950"
                          : "border-transparent text-zinc-500 hover:text-zinc-800"
                      )}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {!selectedSection ? (
                  <div className="p-6 text-center text-xs text-zinc-400">
                    Click an element on the canvas or add one from the right
                    sidebar.
                  </div>
                ) : (
                  <div className="flex flex-col gap-4 p-4 text-xs">
                    {inspectorTab === "content" && (
                      <>
                        {/* GRID CONTROLS (No Grid Title!) */}
                        {secType === "grid" && (
                          <>
                            <div className="flex flex-col gap-2">
                              <span className="font-medium text-zinc-700">
                                Grid Columns
                              </span>
                              <div className="grid grid-cols-4 gap-1.5">
                                {[1, 2, 3, 4].map((num) => (
                                  <button
                                    key={num}
                                    type="button"
                                    onClick={() =>
                                      updateSelected({ columns: num })
                                    }
                                    className={cn(
                                      "rounded-md border py-1.5 text-xs font-semibold transition-colors",
                                      (selectedSection.columns || 2) === num
                                        ? "border-[#8CFF2F] bg-[#8CFF2F]/25 font-medium text-zinc-950"
                                        : "border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                                    )}
                                  >
                                    {num} Col
                                  </button>
                                ))}
                              </div>
                            </div>

                            {(selectedSection.columns || 2) > 1 && (
                              <div className="flex flex-col gap-2">
                                <div className="flex items-center justify-between">
                                  <span className="font-medium text-zinc-700">
                                    Column Width Split
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateSelected({
                                        colWidths: normalizeColWidths(
                                          selectedSection.columns || 2,
                                          null
                                        ),
                                      })
                                    }
                                    className="text-[11px] font-semibold text-zinc-950 underline decoration-[#8CFF2F] decoration-2 underline-offset-2"
                                  >
                                    Equal
                                  </button>
                                </div>
                                <div className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 font-mono text-[11px] text-zinc-600">
                                  {normalizeColWidths(
                                    selectedSection.columns || 2,
                                    selectedSection.colWidths
                                  )
                                    .map((w) => `${Math.round(w)}%`)
                                    .join(" · ")}
                                </div>
                                {GRID_RATIO_PRESETS[
                                  selectedSection.columns || 2
                                ] && (
                                  <div className="flex flex-wrap gap-1.5">
                                    {GRID_RATIO_PRESETS[
                                      selectedSection.columns || 2
                                    ].map((preset) => (
                                      <button
                                        key={preset.label}
                                        type="button"
                                        onClick={() =>
                                          updateSelected({
                                            colWidths: preset.widths,
                                          })
                                        }
                                        className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-600 hover:border-[#8CFF2F] hover:bg-[#8CFF2F]/15 hover:text-zinc-950"
                                      >
                                        {preset.label}
                                      </button>
                                    ))}
                                  </div>
                                )}
                                <p className="text-[11px] text-zinc-400">
                                  Tip: Drag the vertical line between columns on
                                  the canvas to resize freely.
                                </p>
                              </div>
                            )}

                            <div className="flex flex-col gap-1">
                              <div className="flex justify-between">
                                <span className="font-medium text-zinc-700">
                                  Column Gap
                                </span>
                                <span className="text-zinc-400">
                                  {selectedSection.gridGap ?? 16}px
                                </span>
                              </div>
                              <input
                                type="range"
                                min={0}
                                max={48}
                                step={4}
                                value={selectedSection.gridGap ?? 16}
                                onChange={(e) =>
                                  updateSelected({
                                    gridGap: Number(e.target.value),
                                  })
                                }
                                className="accent-[#8CFF2F]"
                              />
                            </div>

                            <div className="flex items-center justify-between gap-2">
                              <span className="font-medium text-zinc-700">
                                Vertical Align
                              </span>
                              <select
                                value={selectedSection.gridAlign || "stretch"}
                                onChange={(e) =>
                                  updateSelected({ gridAlign: e.target.value })
                                }
                                className="h-7 w-28 rounded-md border border-zinc-200 bg-white px-2 text-xs"
                              >
                                <option value="stretch">Stretch</option>
                                <option value="start">Top</option>
                                <option value="center">Middle</option>
                                <option value="end">Bottom</option>
                              </select>
                            </div>
                          </>
                        )}

                        {/* VIDEO CONTROLS (YouTube, Vimeo, Loom, MP4, MP3) */}
                        {secType === "video" && (
                          <>
                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                Video / Media URL
                              </span>
                              <Input
                                placeholder="https://youtube.com/watch?v=... or .mp4 / .mp3"
                                value={selectedSection.videoUrl || ""}
                                onChange={(e) =>
                                  updateSelected({ videoUrl: e.target.value })
                                }
                                className="h-8 text-xs"
                              />
                              <span className="text-[10px] text-zinc-400">
                                Supports YouTube, Shorts, Vimeo, Loom, MP4, WebM,
                                MP3, Spotify &amp; SoundCloud.
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <label className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100">
                                <Upload className="h-3 w-3" />
                                <span>
                                  {uploadingField === "video"
                                    ? "Uploading..."
                                    : "Upload Video / Audio"}
                                </span>
                                <input
                                  type="file"
                                  accept="video/*,audio/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    uploadMediaFile(f, "video", (url) =>
                                      updateSelected({ videoUrl: url })
                                    );
                                  }}
                                />
                              </label>
                              {selectedSection.videoUrl && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSelected({ videoUrl: "" })
                                  }
                                  className="rounded-md border border-zinc-200 px-2 py-1.5 text-[11px] text-red-500 hover:bg-red-50"
                                >
                                  Clear
                                </button>
                              )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                Aspect Ratio
                              </span>
                              <div className="grid grid-cols-4 gap-1.5">
                                {["16:9", "4:3", "1:1", "9:16"].map((ratio) => (
                                  <button
                                    key={ratio}
                                    type="button"
                                    onClick={() =>
                                      updateSelected({ aspectRatio: ratio })
                                    }
                                    className={cn(
                                      "rounded-md border py-1 text-[11px] font-medium",
                                      (selectedSection.aspectRatio || "16:9") ===
                                        ratio
                                        ? "border-[#8CFF2F] bg-[#8CFF2F]/25 font-medium text-zinc-950"
                                        : "border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                                    )}
                                  >
                                    {ratio}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="flex flex-col gap-2">
                              {[
                                { key: "autoplay", label: "Autoplay (muted)" },
                                { key: "loop", label: "Loop playback" },
                                { key: "muted", label: "Start muted" },
                              ].map((opt) => {
                                const on = Boolean(selectedSection[opt.key]);
                                return (
                                  <button
                                    key={opt.key}
                                    type="button"
                                    onClick={() =>
                                      updateSelected({ [opt.key]: !on })
                                    }
                                    className="flex items-center justify-between text-zinc-600"
                                  >
                                    <span>{opt.label}</span>
                                    <span
                                      className={cn(
                                        "flex h-4 w-7 items-center rounded-full p-0.5 transition-colors",
                                        on ? "bg-[#8CFF2F]" : "bg-zinc-300"
                                      )}
                                    >
                                      <span
                                        className={cn(
                                          "h-3 w-3 rounded-full bg-white transition-transform",
                                          on && "translate-x-3"
                                        )}
                                      />
                                    </span>
                                  </button>
                                );
                              })}
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                Caption (Optional)
                              </span>
                              <Input
                                placeholder="Watch the 60-second walkthrough..."
                                value={selectedSection.caption || ""}
                                onChange={(e) =>
                                  updateSelected({ caption: e.target.value })
                                }
                                className="h-8 text-xs"
                              />
                            </div>
                          </>
                        )}

                        {/* AUDIO / MP3 CONTROLS */}
                        {secType === "audio" && (
                          <>
                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                Audio / Stream URL
                              </span>
                              <Input
                                placeholder="https://example.com/track.mp3 or Spotify URL"
                                value={selectedSection.audioUrl || ""}
                                onChange={(e) =>
                                  updateSelected({ audioUrl: e.target.value })
                                }
                                className="h-8 text-xs"
                              />
                              <span className="text-[10px] text-zinc-400">
                                Supports MP3, WAV, M4A, OGG, Spotify &amp;
                                SoundCloud links.
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <label className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100">
                                <Upload className="h-3 w-3" />
                                <span>
                                  {uploadingField === "audio"
                                    ? "Uploading..."
                                    : "Upload MP3 / Audio"}
                                </span>
                                <input
                                  type="file"
                                  accept="audio/*,.mp3,.wav,.m4a,.ogg"
                                  className="hidden"
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    uploadMediaFile(f, "audio", (url) =>
                                      updateSelected({ audioUrl: url })
                                    );
                                  }}
                                />
                              </label>
                              {selectedSection.audioUrl && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSelected({ audioUrl: "" })
                                  }
                                  className="rounded-md border border-zinc-200 px-2 py-1.5 text-[11px] text-red-500 hover:bg-red-50"
                                >
                                  Clear
                                </button>
                              )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                Cover Image URL (Optional)
                              </span>
                              <div className="flex gap-1.5">
                                <Input
                                  placeholder="https://..."
                                  value={selectedSection.coverUrl || ""}
                                  onChange={(e) =>
                                    updateSelected({ coverUrl: e.target.value })
                                  }
                                  className="h-8 flex-1 text-xs"
                                />
                                <label className="flex shrink-0 cursor-pointer items-center rounded-md border border-zinc-200 bg-zinc-50 px-2.5 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100">
                                  Upload
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) =>
                                      uploadMediaFile(
                                        e.target.files?.[0],
                                        "audio-cover",
                                        (url) =>
                                          updateSelected({ coverUrl: url })
                                      )
                                    }
                                  />
                                </label>
                              </div>
                            </div>
                          </>
                        )}

                        {/* IMAGE CONTROLS */}
                        {secType === "image" && (
                          <>
                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                Image URL
                              </span>
                              <Input
                                placeholder="https://..."
                                value={selectedSection.imageUrl || ""}
                                onChange={(e) =>
                                  updateSelected({ imageUrl: e.target.value })
                                }
                                className="h-8 text-xs"
                              />
                              <div className="flex items-center gap-1.5">
                                <label className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100">
                                  <Upload className="h-3 w-3" />
                                  <span>
                                    {uploadingField === "images"
                                      ? "Uploading..."
                                      : "Upload Image"}
                                  </span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) =>
                                      uploadMediaFile(
                                        e.target.files?.[0],
                                        "images",
                                        (url) =>
                                          updateSelected({ imageUrl: url })
                                      )
                                    }
                                  />
                                </label>
                                {selectedSection.imageUrl && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateSelected({ imageUrl: "" })
                                    }
                                    className="rounded-md border border-zinc-200 px-2 py-1.5 text-[11px] text-red-500 hover:bg-red-50"
                                  >
                                    Clear
                                  </button>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                Alt Text
                              </span>
                              <Input
                                placeholder="Describe image for SEO & accessibility"
                                value={selectedSection.alt || ""}
                                onChange={(e) =>
                                  updateSelected({ alt: e.target.value })
                                }
                                className="h-8 text-xs"
                              />
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                Caption (Optional)
                              </span>
                              <Input
                                placeholder="Caption under image"
                                value={selectedSection.caption || ""}
                                onChange={(e) =>
                                  updateSelected({ caption: e.target.value })
                                }
                                className="h-8 text-xs"
                              />
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                Click Link URL (Optional)
                              </span>
                              <Input
                                placeholder="https://..."
                                value={selectedSection.href || ""}
                                onChange={(e) =>
                                  updateSelected({ href: e.target.value })
                                }
                                className="h-8 text-xs"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div className="flex flex-col gap-1">
                                <span className="font-medium text-zinc-700">
                                  Aspect Ratio
                                </span>
                                <select
                                  value={selectedSection.aspectRatio || "auto"}
                                  onChange={(e) =>
                                    updateSelected({
                                      aspectRatio: e.target.value,
                                    })
                                  }
                                  className="h-7 rounded-md border border-zinc-200 bg-white px-2 text-xs"
                                >
                                  <option value="auto">Auto</option>
                                  <option value="16:9">16:9</option>
                                  <option value="4:3">4:3</option>
                                  <option value="3:2">3:2</option>
                                  <option value="1:1">1:1 Square</option>
                                </select>
                              </div>
                              <div className="flex flex-col gap-1">
                                <span className="font-medium text-zinc-700">
                                  Fit
                                </span>
                                <select
                                  value={selectedSection.objectFit || "cover"}
                                  onChange={(e) =>
                                    updateSelected({
                                      objectFit: e.target.value,
                                    })
                                  }
                                  className="h-7 rounded-md border border-zinc-200 bg-white px-2 text-xs"
                                >
                                  <option value="cover">Cover</option>
                                  <option value="contain">Contain</option>
                                </select>
                              </div>
                            </div>
                          </>
                        )}

                        {/* EMBED URL CONTROLS */}
                        {secType === "embed" && (
                          <>
                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                HTTPS Embed URL
                              </span>
                              <Input
                                placeholder="https://calendly.com/... or Figma / CodePen"
                                value={selectedSection.embedUrl || ""}
                                onChange={(e) =>
                                  updateSelected({ embedUrl: e.target.value })
                                }
                                className="h-8 text-xs"
                              />
                            </div>
                            <div className="flex flex-col gap-1">
                              <div className="flex justify-between">
                                <span className="font-medium text-zinc-700">
                                  Embed Height
                                </span>
                                <span className="text-zinc-400">
                                  {selectedSection.embedHeight || 360}px
                                </span>
                              </div>
                              <input
                                type="range"
                                min={180}
                                max={760}
                                step={20}
                                value={selectedSection.embedHeight || 360}
                                onChange={(e) =>
                                  updateSelected({
                                    embedHeight: Number(e.target.value),
                                  })
                                }
                                className="accent-[#8CFF2F]"
                              />
                            </div>
                          </>
                        )}

                        {/* THEME TOGGLE */}
                        {secType === "theme-toggle" && (
                          <div className="flex flex-col gap-2">
                            <span className="font-medium text-zinc-700">
                              Switch Variant
                            </span>
                            <div className="grid grid-cols-2 gap-1.5">
                              {[
                                { id: "switch", label: "Toggle Switch" },
                                { id: "icon", label: "Icon Button" },
                              ].map((v) => {
                                const current =
                                  selectedSection.toggleVariant || "switch";
                                return (
                                  <button
                                    key={v.id}
                                    type="button"
                                    onClick={() =>
                                      updateSelected({ toggleVariant: v.id })
                                    }
                                    className={cn(
                                      "rounded-md border py-1.5 text-xs font-medium transition-colors",
                                      current === v.id
                                        ? "border-[#8CFF2F] bg-[#8CFF2F]/25 font-medium text-zinc-950"
                                        : "border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                                    )}
                                  >
                                    {v.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* CUSTOM CODE */}
                        {secType === "custom-code" && (
                          <div className="flex flex-col gap-1.5">
                            <span className="font-medium text-zinc-700">
                              Custom HTML / Code
                            </span>
                            <textarea
                              rows={8}
                              value={selectedSection.customHtml || ""}
                              onChange={(e) =>
                                updateSelected({ customHtml: e.target.value })
                              }
                              placeholder="<div>Your custom HTML...</div>"
                              className="w-full rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-2 font-mono text-[11px] text-zinc-800 focus:border-[#8CFF2F] focus:bg-white focus:outline-none"
                            />
                          </div>
                        )}

                        {/* HERO CONTROLS */}
                        {secType === "hero" && (
                          <>
                            <div className="flex flex-col gap-2">
                              <span className="font-medium text-zinc-700">
                                Header Layout
                              </span>
                              <div className="grid grid-cols-3 gap-1.5">
                                {[
                                  { id: "card", label: "Card" },
                                  { id: "centered", label: "Centered" },
                                  { id: "minimal", label: "Minimal" },
                                ].map((l) => (
                                  <button
                                    key={l.id}
                                    type="button"
                                    onClick={() =>
                                      updateSelected({ heroLayout: l.id })
                                    }
                                    className={cn(
                                      "rounded-md border py-1.5 text-xs font-medium",
                                      (selectedSection.heroLayout || "card") ===
                                        l.id
                                        ? "border-[#8CFF2F] bg-[#8CFF2F]/25 font-medium text-zinc-950"
                                        : "border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                                    )}
                                  >
                                    {l.label}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                Display Name Override
                              </span>
                              <Input
                                placeholder={
                                  userData.displayName || "Uses profile name"
                                }
                                value={selectedSection.title || ""}
                                onChange={(e) =>
                                  updateSelected({ title: e.target.value })
                                }
                                className="h-8 text-xs"
                              />
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                Bio Override
                              </span>
                              <textarea
                                rows={3}
                                placeholder={
                                  userData.profile?.bio ||
                                  "Uses your profile bio by default"
                                }
                                value={selectedSection.subtitle || ""}
                                onChange={(e) =>
                                  updateSelected({ subtitle: e.target.value })
                                }
                                className="w-full rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs focus:border-[#8CFF2F] focus:outline-none"
                              />
                            </div>

                            {[
                              { key: "showAvatar", label: "Show Avatar" },
                              { key: "showLocation", label: "Show Location" },
                              { key: "showMrr", label: "Show MRR Badge" },
                            ].map((opt) => {
                              const on = selectedSection[opt.key] !== false;
                              return (
                                <button
                                  key={opt.key}
                                  type="button"
                                  onClick={() =>
                                    updateSelected({ [opt.key]: !on })
                                  }
                                  className="flex items-center justify-between text-zinc-600"
                                >
                                  <span>{opt.label}</span>
                                  <span
                                    className={cn(
                                      "flex h-4 w-7 items-center rounded-full p-0.5 transition-colors",
                                      on ? "bg-[#8CFF2F]" : "bg-zinc-300"
                                    )}
                                  >
                                    <span
                                      className={cn(
                                        "h-3 w-3 rounded-full bg-white transition-transform",
                                        on && "translate-x-3"
                                      )}
                                    />
                                  </span>
                                </button>
                              );
                            })}
                          </>
                        )}

                        {/* GENERIC TITLE & SUBTITLE WHERE APPLICABLE */}
                        {showGenericTitle && (
                          <div className="flex flex-col gap-1.5">
                            <span className="font-medium text-zinc-700">
                              {secType === "button"
                                ? "Button Label"
                                : secType === "testimonial"
                                  ? "Author Name"
                                  : secType === "audio"
                                    ? "Track Title"
                                    : "Title"}
                            </span>
                            <Input
                              value={selectedSection.title || ""}
                              onChange={(e) =>
                                updateSelected({ title: e.target.value })
                              }
                              className="h-8 text-xs"
                            />
                          </div>
                        )}

                        {secType === "heading" && (
                          <>
                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                Eyebrow Badge (Optional)
                              </span>
                              <Input
                                placeholder="e.g. CASE STUDY"
                                value={selectedSection.eyebrow || ""}
                                onChange={(e) =>
                                  updateSelected({ eyebrow: e.target.value })
                                }
                                className="h-8 text-xs"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div className="flex flex-col gap-1">
                                <span className="font-medium text-zinc-700">
                                  Tag
                                </span>
                                <select
                                  value={selectedSection.headingTag || "h2"}
                                  onChange={(e) =>
                                    updateSelected({
                                      headingTag: e.target.value,
                                    })
                                  }
                                  className="h-7 rounded-md border border-zinc-200 bg-white px-2 text-xs"
                                >
                                  <option value="h1">H1</option>
                                  <option value="h2">H2</option>
                                  <option value="h3">H3</option>
                                </select>
                              </div>
                              <div className="flex flex-col gap-1">
                                <span className="font-medium text-zinc-700">
                                  Size
                                </span>
                                <select
                                  value={selectedSection.headingSize || "lg"}
                                  onChange={(e) =>
                                    updateSelected({
                                      headingSize: e.target.value,
                                    })
                                  }
                                  className="h-7 rounded-md border border-zinc-200 bg-white px-2 text-xs"
                                >
                                  <option value="sm">Small</option>
                                  <option value="md">Medium</option>
                                  <option value="lg">Large</option>
                                  <option value="xl">XL</option>
                                  <option value="2xl">2XL Hero</option>
                                </select>
                              </div>
                            </div>
                          </>
                        )}

                        {showGenericSubtitle && (
                          <div className="flex flex-col gap-1.5">
                            <span className="font-medium text-zinc-700">
                              {secType === "text"
                                ? "Paragraph Text"
                                : secType === "testimonial"
                                  ? "Quote"
                                  : "Subtitle / Description"}
                            </span>
                            <textarea
                              rows={secType === "text" ? 5 : 3}
                              value={selectedSection.subtitle || ""}
                              onChange={(e) =>
                                updateSelected({ subtitle: e.target.value })
                              }
                              className="w-full rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs focus:border-[#8CFF2F] focus:outline-none"
                            />
                          </div>
                        )}

                        {secType === "text" && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-zinc-700">
                              Font Size
                            </span>
                            <select
                              value={selectedSection.fontSize || "sm"}
                              onChange={(e) =>
                                updateSelected({ fontSize: e.target.value })
                              }
                              className="h-7 w-28 rounded-md border border-zinc-200 bg-white px-2 text-xs"
                            >
                              <option value="xs">Small (12px)</option>
                              <option value="sm">Default (14px)</option>
                              <option value="base">Medium (16px)</option>
                              <option value="lg">Large (18px)</option>
                            </select>
                          </div>
                        )}

                        {/* BUTTON SPECIFIC CONTROLS */}
                        {secType === "button" && (
                          <>
                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                Link URL
                              </span>
                              <Input
                                placeholder="https://example.com or mailto:you@..."
                                value={selectedSection.href || ""}
                                onChange={(e) =>
                                  updateSelected({ href: e.target.value })
                                }
                                className="h-8 text-xs"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div className="flex flex-col gap-1">
                                <span className="font-medium text-zinc-700">
                                  Variant
                                </span>
                                <select
                                  value={
                                    selectedSection.buttonVariant || "solid"
                                  }
                                  onChange={(e) =>
                                    updateSelected({
                                      buttonVariant: e.target.value,
                                    })
                                  }
                                  className="h-7 rounded-md border border-zinc-200 bg-white px-2 text-xs"
                                >
                                  <option value="solid">Solid</option>
                                  <option value="pill">Pill</option>
                                  <option value="outline">Outline</option>
                                  <option value="soft">Soft Tint</option>
                                  <option value="dark">High Contrast</option>
                                </select>
                              </div>
                              <div className="flex flex-col gap-1">
                                <span className="font-medium text-zinc-700">
                                  Size
                                </span>
                                <select
                                  value={selectedSection.buttonSize || "md"}
                                  onChange={(e) =>
                                    updateSelected({
                                      buttonSize: e.target.value,
                                    })
                                  }
                                  className="h-7 rounded-md border border-zinc-200 bg-white px-2 text-xs"
                                >
                                  <option value="sm">Small</option>
                                  <option value="md">Medium</option>
                                  <option value="lg">Large</option>
                                </select>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                updateSelected({
                                  fullWidth: !selectedSection.fullWidth,
                                })
                              }
                              className="flex items-center justify-between text-zinc-600"
                            >
                              <span>Full Width Button</span>
                              <span
                                className={cn(
                                  "flex h-4 w-7 items-center rounded-full p-0.5 transition-colors",
                                  selectedSection.fullWidth
                                    ? "bg-[#8CFF2F]"
                                    : "bg-zinc-300"
                                )}
                              >
                                <span
                                  className={cn(
                                    "h-3 w-3 rounded-full bg-white transition-transform",
                                    selectedSection.fullWidth && "translate-x-3"
                                  )}
                                />
                              </span>
                            </button>
                          </>
                        )}

                        {/* ICON PICKER FOR BUTTON & ICON */}
                        {(secType === "button" || secType === "icon") && (
                          <div className="flex flex-col gap-2">
                            <span className="font-medium text-zinc-700">
                              {secType === "button" ? "Button Icon" : "Icon"}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setIconPickerTarget({ kind: "section" })
                                }
                                className="flex flex-1 items-center justify-between rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-700 hover:bg-zinc-50"
                              >
                                <span className="flex items-center gap-2">
                                  <DynamicLucideIcon
                                    name={
                                      selectedSection.buttonIcon !== undefined
                                        ? selectedSection.buttonIcon
                                        : secType === "button"
                                          ? "ArrowRight"
                                          : "Sparkles"
                                    }
                                    className="h-3.5 w-3.5 text-zinc-900"
                                  />
                                  <span>
                                    {selectedSection.buttonIcon === "none"
                                      ? "No Icon"
                                      : selectedSection.buttonIcon ||
                                        (secType === "button"
                                          ? "ArrowRight"
                                          : "Sparkles")}
                                  </span>
                                </span>
                                <span className="text-[11px] font-semibold text-zinc-950">
                                  Choose
                                </span>
                              </button>
                            </div>

                            {secType === "button" &&
                              selectedSection.buttonIcon !== "none" && (
                                <div className="grid grid-cols-2 gap-1.5">
                                  {[
                                    { id: "left", label: "Icon Left" },
                                    { id: "right", label: "Icon Right" },
                                  ].map((pos) => (
                                    <button
                                      key={pos.id}
                                      type="button"
                                      onClick={() =>
                                        updateSelected({ iconPosition: pos.id })
                                      }
                                      className={cn(
                                        "rounded-md border py-1 text-[11px] font-medium",
                                        (selectedSection.iconPosition ||
                                          "right") === pos.id
                                          ? "border-[#8CFF2F] bg-[#8CFF2F]/25 font-medium text-zinc-950"
                                          : "border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                                      )}
                                    >
                                      {pos.label}
                                    </button>
                                  ))}
                                </div>
                              )}

                            {secType === "icon" && (
                              <div className="grid grid-cols-2 gap-2">
                                <div className="flex flex-col gap-1">
                                  <span className="font-medium text-zinc-700">
                                    Size
                                  </span>
                                  <select
                                    value={selectedSection.iconSize || "md"}
                                    onChange={(e) =>
                                      updateSelected({
                                        iconSize: e.target.value,
                                      })
                                    }
                                    className="h-7 rounded-md border border-zinc-200 bg-white px-2 text-xs"
                                  >
                                    <option value="sm">Small</option>
                                    <option value="md">Medium</option>
                                    <option value="lg">Large</option>
                                    <option value="xl">XL</option>
                                  </select>
                                </div>
                                <div className="flex flex-col gap-1">
                                  <span className="font-medium text-zinc-700">
                                    Shape
                                  </span>
                                  <select
                                    value={
                                      selectedSection.iconShape || "rounded"
                                    }
                                    onChange={(e) =>
                                      updateSelected({
                                        iconShape: e.target.value,
                                      })
                                    }
                                    className="h-7 rounded-md border border-zinc-200 bg-white px-2 text-xs"
                                  >
                                    <option value="rounded">Rounded</option>
                                    <option value="circle">Circle</option>
                                    <option value="outline">Outline</option>
                                    <option value="plain">Plain</option>
                                  </select>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* SPACER CONTROLS */}
                        {secType === "spacer" && (
                          <div className="flex flex-col gap-1">
                            <div className="flex justify-between">
                              <span className="font-medium text-zinc-700">
                                Spacer Height
                              </span>
                              <span className="text-zinc-400">
                                {selectedSection.spacerHeight || 32}px
                              </span>
                            </div>
                            <input
                              type="range"
                              min={8}
                              max={160}
                              step={4}
                              value={selectedSection.spacerHeight || 32}
                              onChange={(e) =>
                                updateSelected({
                                  spacerHeight: Number(e.target.value),
                                })
                              }
                              className="accent-[#8CFF2F]"
                            />
                          </div>
                        )}

                        {/* DIVIDER CONTROLS */}
                        {secType === "divider" && (
                          <>
                            <div className="grid grid-cols-2 gap-2">
                              <div className="flex flex-col gap-1">
                                <span className="font-medium text-zinc-700">
                                  Style
                                </span>
                                <select
                                  value={
                                    selectedSection.dividerStyle || "solid"
                                  }
                                  onChange={(e) =>
                                    updateSelected({
                                      dividerStyle: e.target.value,
                                    })
                                  }
                                  className="h-7 rounded-md border border-zinc-200 bg-white px-2 text-xs"
                                >
                                  <option value="solid">Solid</option>
                                  <option value="dashed">Dashed</option>
                                  <option value="dotted">Dotted</option>
                                </select>
                              </div>
                              <div className="flex flex-col gap-1">
                                <span className="font-medium text-zinc-700">
                                  Thickness
                                </span>
                                <select
                                  value={selectedSection.dividerThickness || 1}
                                  onChange={(e) =>
                                    updateSelected({
                                      dividerThickness: Number(e.target.value),
                                    })
                                  }
                                  className="h-7 rounded-md border border-zinc-200 bg-white px-2 text-xs"
                                >
                                  <option value={1}>1px</option>
                                  <option value={2}>2px</option>
                                  <option value={4}>4px</option>
                                </select>
                              </div>
                            </div>
                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                Center Label (Optional)
                              </span>
                              <Input
                                placeholder="e.g. WORK"
                                value={selectedSection.dividerLabel || ""}
                                onChange={(e) =>
                                  updateSelected({
                                    dividerLabel: e.target.value,
                                  })
                                }
                                className="h-8 text-xs"
                              />
                            </div>
                          </>
                        )}

                        {/* LIST ITEMS EDITOR */}
                        {secType === "list" && (
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-zinc-700">
                                List Style
                              </span>
                              <select
                                value={selectedSection.listStyle || "checklist"}
                                onChange={(e) =>
                                  updateSelected({ listStyle: e.target.value })
                                }
                                className="h-7 rounded-md border border-zinc-200 bg-white px-2 text-xs"
                              >
                                <option value="checklist">Checklist</option>
                                <option value="numbered">Numbered</option>
                                <option value="bullets">Bullets</option>
                              </select>
                            </div>
                            <span className="font-medium text-zinc-700">
                              Items
                            </span>
                            {(
                              selectedSection.listItems || [
                                {
                                  id: "l1",
                                  text: "Foundations of Product Building",
                                },
                                {
                                  id: "l2",
                                  text: "Designing Clean User Interfaces",
                                },
                                {
                                  id: "l3",
                                  text: "Shipping & Measuring Analytics",
                                },
                              ]
                            ).map((item, idx, arr) => {
                              const text =
                                typeof item === "string" ? item : item.text;
                              return (
                                <div
                                  key={item.id || idx}
                                  className="flex items-center gap-1"
                                >
                                  <Input
                                    value={text}
                                    onChange={(e) => {
                                      const next = arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              id: it.id || createItemId(),
                                              text: e.target.value,
                                            }
                                          : typeof it === "string"
                                            ? { id: createItemId(), text: it }
                                            : it
                                      );
                                      updateSelected({ listItems: next });
                                    }}
                                    className="h-7 flex-1 text-xs"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateSelected({
                                        listItems: arr.filter(
                                          (_, i) => i !== idx
                                        ),
                                      })
                                    }
                                    className="p-1 text-zinc-400 hover:text-red-500"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              );
                            })}
                            <button
                              type="button"
                              onClick={() => {
                                const current = selectedSection.listItems || [
                                  {
                                    id: "l1",
                                    text: "Foundations of Product Building",
                                  },
                                  {
                                    id: "l2",
                                    text: "Designing Clean User Interfaces",
                                  },
                                ];
                                updateSelected({
                                  listItems: [
                                    ...current,
                                    { id: createItemId(), text: "New item" },
                                  ],
                                });
                              }}
                              className="inline-flex items-center justify-center gap-1 rounded-md border border-dashed border-zinc-300 py-1.5 text-[11px] font-medium text-zinc-600 hover:border-[#8CFF2F] hover:bg-[#8CFF2F]/15 hover:text-zinc-950"
                            >
                              <Plus className="h-3 w-3" />
                              <span>Add Item</span>
                            </button>
                          </div>
                        )}

                        {/* COUNTER METRICS EDITOR */}
                        {secType === "counter" && (
                          <div className="flex flex-col gap-2">
                            <span className="font-medium text-zinc-700">
                              Metrics
                            </span>
                            {(
                              selectedSection.metrics || [
                                { id: "m1", value: "2,886", label: "Visits" },
                                { id: "m2", value: "12+", label: "Projects" },
                                { id: "m3", value: "480", label: "Stars" },
                              ]
                            ).map((m, idx, arr) => (
                              <div
                                key={m.id || idx}
                                className="flex items-center gap-1.5"
                              >
                                <Input
                                  value={m.value}
                                  placeholder="10k+"
                                  onChange={(e) => {
                                    const next = arr.map((it, i) =>
                                      i === idx
                                        ? { ...it, value: e.target.value }
                                        : it
                                    );
                                    updateSelected({ metrics: next });
                                  }}
                                  className="h-7 w-20 text-xs font-semibold"
                                />
                                <Input
                                  value={m.label}
                                  placeholder="Label"
                                  onChange={(e) => {
                                    const next = arr.map((it, i) =>
                                      i === idx
                                        ? { ...it, label: e.target.value }
                                        : it
                                    );
                                    updateSelected({ metrics: next });
                                  }}
                                  className="h-7 flex-1 text-xs"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSelected({
                                      metrics: arr.filter((_, i) => i !== idx),
                                    })
                                  }
                                  className="p-1 text-zinc-400 hover:text-red-500"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() => {
                                const cur = selectedSection.metrics || [
                                  { id: "m1", value: "2,886", label: "Visits" },
                                  { id: "m2", value: "12+", label: "Projects" },
                                ];
                                updateSelected({
                                  metrics: [
                                    ...cur,
                                    {
                                      id: createItemId(),
                                      value: "100%",
                                      label: "New Metric",
                                    },
                                  ],
                                });
                              }}
                              className="inline-flex items-center justify-center gap-1 rounded-md border border-dashed border-zinc-300 py-1.5 text-[11px] font-medium text-zinc-600 hover:border-[#8CFF2F] hover:bg-[#8CFF2F]/15 hover:text-zinc-950"
                            >
                              <Plus className="h-3 w-3" />
                              <span>Add Metric</span>
                            </button>
                          </div>
                        )}

                        {/* TABS EDITOR */}
                        {secType === "tabs" && (
                          <div className="flex flex-col gap-2.5">
                            <span className="font-medium text-zinc-700">
                              Tab Items
                            </span>
                            {(
                              selectedSection.tabItems || [
                                {
                                  id: "t1",
                                  label: "Overview",
                                  content:
                                    "Overview of recent indie products and launches.",
                                },
                                {
                                  id: "t2",
                                  label: "Stack",
                                  content:
                                    "Built with Next.js, Tailwind CSS, and shadcn/ui.",
                                },
                              ]
                            ).map((tab, idx, arr) => (
                              <div
                                key={tab.id || idx}
                                className="flex flex-col gap-1.5 rounded-lg border border-zinc-200 p-2"
                              >
                                <div className="flex items-center gap-1">
                                  <Input
                                    value={tab.label}
                                    placeholder="Tab Title"
                                    onChange={(e) => {
                                      const next = arr.map((it, i) =>
                                        i === idx
                                          ? { ...it, label: e.target.value }
                                          : it
                                      );
                                      updateSelected({ tabItems: next });
                                    }}
                                    className="h-7 flex-1 text-xs font-medium"
                                  />
                                  {arr.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateSelected({
                                          tabItems: arr.filter(
                                            (_, i) => i !== idx
                                          ),
                                        })
                                      }
                                      className="p-1 text-zinc-400 hover:text-red-500"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                                <textarea
                                  rows={2}
                                  value={tab.content}
                                  onChange={(e) => {
                                    const next = arr.map((it, i) =>
                                      i === idx
                                        ? { ...it, content: e.target.value }
                                        : it
                                    );
                                    updateSelected({ tabItems: next });
                                  }}
                                  className="w-full rounded-md border border-zinc-200 px-2 py-1 text-xs focus:border-[#8CFF2F] focus:outline-none"
                                />
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() => {
                                const cur = selectedSection.tabItems || [
                                  {
                                    id: "t1",
                                    label: "Overview",
                                    content: "Tab content...",
                                  },
                                ];
                                updateSelected({
                                  tabItems: [
                                    ...cur,
                                    {
                                      id: createItemId(),
                                      label: "New Tab",
                                      content: "Describe details here...",
                                    },
                                  ],
                                });
                              }}
                              className="inline-flex items-center justify-center gap-1 rounded-md border border-dashed border-zinc-300 py-1.5 text-[11px] font-medium text-zinc-600 hover:border-[#8CFF2F] hover:bg-[#8CFF2F]/15 hover:text-zinc-950"
                            >
                              <Plus className="h-3 w-3" />
                              <span>Add Tab</span>
                            </button>
                          </div>
                        )}

                        {/* ACCORDION FAQ EDITOR */}
                        {secType === "accordion" && (
                          <div className="flex flex-col gap-2.5">
                            <span className="font-medium text-zinc-700">
                              Questions &amp; Answers
                            </span>
                            {(
                              selectedSection.faqItems || [
                                {
                                  id: "q1",
                                  question:
                                    "What services or products do you build?",
                                  answer:
                                    "Full-stack web apps, SaaS MVPs, and developer tools.",
                                },
                                {
                                  id: "q2",
                                  question:
                                    "Are you available for consulting?",
                                  answer:
                                    "Yes — reach out via social links or email.",
                                },
                              ]
                            ).map((faq, idx, arr) => (
                              <div
                                key={faq.id || idx}
                                className="flex flex-col gap-1.5 rounded-lg border border-zinc-200 p-2"
                              >
                                <div className="flex items-center gap-1">
                                  <Input
                                    value={faq.question}
                                    placeholder="Question"
                                    onChange={(e) => {
                                      const next = arr.map((it, i) =>
                                        i === idx
                                          ? { ...it, question: e.target.value }
                                          : it
                                      );
                                      updateSelected({ faqItems: next });
                                    }}
                                    className="h-7 flex-1 text-xs font-medium"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateSelected({
                                        faqItems: arr.filter(
                                          (_, i) => i !== idx
                                        ),
                                      })
                                    }
                                    className="p-1 text-zinc-400 hover:text-red-500"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                                <textarea
                                  rows={2}
                                  value={faq.answer}
                                  placeholder="Answer"
                                  onChange={(e) => {
                                    const next = arr.map((it, i) =>
                                      i === idx
                                        ? { ...it, answer: e.target.value }
                                        : it
                                    );
                                    updateSelected({ faqItems: next });
                                  }}
                                  className="w-full rounded-md border border-zinc-200 px-2 py-1 text-xs focus:border-[#8CFF2F] focus:outline-none"
                                />
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() => {
                                const cur = selectedSection.faqItems || [];
                                updateSelected({
                                  faqItems: [
                                    ...cur,
                                    {
                                      id: createItemId(),
                                      question: "New question?",
                                      answer: "Write your answer here.",
                                    },
                                  ],
                                });
                              }}
                              className="inline-flex items-center justify-center gap-1 rounded-md border border-dashed border-zinc-300 py-1.5 text-[11px] font-medium text-zinc-600 hover:border-[#8CFF2F] hover:bg-[#8CFF2F]/15 hover:text-zinc-950"
                            >
                              <Plus className="h-3 w-3" />
                              <span>Add Question</span>
                            </button>
                          </div>
                        )}

                        {/* FEATURES CARDS EDITOR */}
                        {secType === "features" && (
                          <div className="flex flex-col gap-2">
                            <span className="font-medium text-zinc-700">
                              Feature Cards
                            </span>
                            {(
                              selectedSection.featureItems || [
                                {
                                  id: "f1",
                                  icon: "Sparkles",
                                  title: "Clean Architecture",
                                  desc: "Modular, maintainable code crafted for speed.",
                                },
                                {
                                  id: "f2",
                                  icon: "Zap",
                                  title: "Fast Performance",
                                  desc: "Optimized assets and instant interactions.",
                                },
                                {
                                  id: "f3",
                                  icon: "Layers",
                                  title: "Modern Stack",
                                  desc: "Shipped with Next.js and scalable APIs.",
                                },
                              ]
                            ).map((feat, idx, arr) => (
                              <div
                                key={feat.id || idx}
                                className="flex flex-col gap-1.5 rounded-lg border border-zinc-200 p-2"
                              >
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setIconPickerTarget({
                                        kind: "feature",
                                        index: idx,
                                      })
                                    }
                                    title="Pick icon"
                                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-zinc-200 text-zinc-900 hover:bg-[#8CFF2F]/20"
                                  >
                                    <DynamicLucideIcon
                                      name={feat.icon || "Sparkles"}
                                      className="h-3.5 w-3.5"
                                    />
                                  </button>
                                  <Input
                                    value={feat.title}
                                    onChange={(e) => {
                                      const next = arr.map((it, i) =>
                                        i === idx
                                          ? { ...it, title: e.target.value }
                                          : it
                                      );
                                      updateSelected({ featureItems: next });
                                    }}
                                    className="h-7 flex-1 text-xs font-medium"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateSelected({
                                        featureItems: arr.filter(
                                          (_, i) => i !== idx
                                        ),
                                      })
                                    }
                                    className="p-1 text-zinc-400 hover:text-red-500"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                                <textarea
                                  rows={2}
                                  value={feat.desc}
                                  onChange={(e) => {
                                    const next = arr.map((it, i) =>
                                      i === idx
                                        ? { ...it, desc: e.target.value }
                                        : it
                                    );
                                    updateSelected({ featureItems: next });
                                  }}
                                  className="w-full rounded-md border border-zinc-200 px-2 py-1 text-xs focus:border-[#8CFF2F] focus:outline-none"
                                />
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() => {
                                const cur = selectedSection.featureItems || [];
                                updateSelected({
                                  featureItems: [
                                    ...cur,
                                    {
                                      id: createItemId(),
                                      icon: "Star",
                                      title: "New Feature",
                                      desc: "Describe this capability.",
                                    },
                                  ],
                                });
                              }}
                              className="inline-flex items-center justify-center gap-1 rounded-md border border-dashed border-zinc-300 py-1.5 text-[11px] font-medium text-zinc-600 hover:border-[#8CFF2F] hover:bg-[#8CFF2F]/15 hover:text-zinc-950"
                            >
                              <Plus className="h-3 w-3" />
                              <span>Add Card</span>
                            </button>
                          </div>
                        )}

                        {/* CALLOUT BANNER */}
                        {secType === "callout" && (
                          <>
                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                Button Text
                              </span>
                              <Input
                                placeholder="Get in Touch"
                                value={selectedSection.buttonText || ""}
                                onChange={(e) =>
                                  updateSelected({ buttonText: e.target.value })
                                }
                                className="h-8 text-xs"
                              />
                            </div>
                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                Button URL
                              </span>
                              <Input
                                placeholder="https://... or mailto:..."
                                value={selectedSection.href || ""}
                                onChange={(e) =>
                                  updateSelected({ href: e.target.value })
                                }
                                className="h-8 text-xs"
                              />
                            </div>
                          </>
                        )}

                        {/* TESTIMONIAL */}
                        {secType === "testimonial" && (
                          <>
                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                Role / Company
                              </span>
                              <Input
                                placeholder="Founder, Acme Labs"
                                value={selectedSection.authorRole || ""}
                                onChange={(e) =>
                                  updateSelected({ authorRole: e.target.value })
                                }
                                className="h-8 text-xs"
                              />
                            </div>
                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                Author Avatar URL (Optional)
                              </span>
                              <Input
                                placeholder="https://..."
                                value={selectedSection.authorAvatar || ""}
                                onChange={(e) =>
                                  updateSelected({
                                    authorAvatar: e.target.value,
                                  })
                                }
                                className="h-8 text-xs"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                updateSelected({
                                  showStars:
                                    selectedSection.showStars === false,
                                })
                              }
                              className="flex items-center justify-between text-zinc-600"
                            >
                              <span>Show 5-Star Rating</span>
                              <span
                                className={cn(
                                  "flex h-4 w-7 items-center rounded-full p-0.5 transition-colors",
                                  selectedSection.showStars !== false
                                    ? "bg-[#8CFF2F]"
                                    : "bg-zinc-300"
                                )}
                              >
                                <span
                                  className={cn(
                                    "h-3 w-3 rounded-full bg-white transition-transform",
                                    selectedSection.showStars !== false &&
                                      "translate-x-3"
                                  )}
                                />
                              </span>
                            </button>
                          </>
                        )}

                        {/* SOCIALS STYLE */}
                        {secType === "socials" && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-zinc-700">
                              Display Style
                            </span>
                            <select
                              value={selectedSection.socialStyle || "pills"}
                              onChange={(e) =>
                                updateSelected({ socialStyle: e.target.value })
                              }
                              className="h-7 w-28 rounded-md border border-zinc-200 bg-white px-2 text-xs"
                            >
                              <option value="pills">Pills + Name</option>
                              <option value="icons">Icons Only</option>
                            </select>
                          </div>
                        )}

                        {/* GITHUB BLOCK */}
                        {secType === "github" && (
                          <div className="flex flex-col gap-1.5">
                            <span className="font-medium text-zinc-700">
                              GitHub Username
                            </span>
                            <Input
                              placeholder="e.g. torvalds (or set in Social Media)"
                              value={selectedSection.githubUsername || ""}
                              onChange={(e) =>
                                updateSelected({
                                  githubUsername: e.target.value,
                                })
                              }
                              className="h-8 text-xs"
                            />
                          </div>
                        )}

                        {/* NEWSLETTER */}
                        {secType === "newsletter" && (
                          <>
                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                Destination Email (Optional)
                              </span>
                              <Input
                                placeholder="you@domain.com"
                                value={selectedSection.contactEmail || ""}
                                onChange={(e) =>
                                  updateSelected({
                                    contactEmail: e.target.value,
                                  })
                                }
                                className="h-8 text-xs"
                              />
                            </div>
                            <div className="flex flex-col gap-1.5">
                              <span className="font-medium text-zinc-700">
                                Input Placeholder
                              </span>
                              <Input
                                placeholder="Enter your email to stay in touch..."
                                value={selectedSection.placeholder || ""}
                                onChange={(e) =>
                                  updateSelected({
                                    placeholder: e.target.value,
                                  })
                                }
                                className="h-8 text-xs"
                              />
                            </div>
                          </>
                        )}

                        {/* COLUMNS & HORIZONTAL ALIGNMENT */}
                        {showColumnsSelect && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-zinc-600">
                              Columns
                            </span>
                            <select
                              value={selectedSection.columns || 2}
                              onChange={(e) =>
                                updateSelected({
                                  columns: Number(e.target.value),
                                })
                              }
                              className="h-7 w-28 rounded-md border border-zinc-200 bg-white px-2 text-xs"
                            >
                              <option value={1}>1</option>
                              <option value={2}>2</option>
                              <option value={3}>3</option>
                              <option value={4}>4</option>
                            </select>
                          </div>
                        )}

                        {showAlignSelect && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-zinc-600">
                              Horizontal Align
                            </span>
                            <select
                              value={selectedSection.align || "left"}
                              onChange={(e) =>
                                updateSelected({ align: e.target.value })
                              }
                              className="h-7 w-28 rounded-md border border-zinc-200 bg-white px-2 text-xs"
                            >
                              <option value="left">Left</option>
                              <option value="center">Center</option>
                              <option value="right">Right</option>
                            </select>
                          </div>
                        )}
                      </>
                    )}

                    {inspectorTab === "style" && (
                      <>
                        <div className="flex flex-col gap-2">
                          <span className="font-medium text-zinc-700">
                            Block Style
                          </span>
                          <div className="grid grid-cols-2 gap-1.5">
                            {[
                              { id: "default", label: "Default" },
                              { id: "bordered", label: "Bordered" },
                              { id: "elevated", label: "Elevated" },
                              { id: "accent", label: "Accent" },
                              { id: "tinted", label: "Soft Tint" },
                              { id: "gradient", label: "Gradient" },
                            ].map((st) => {
                              const current =
                                selectedSection.blockStyle || "default";
                              return (
                                <button
                                  key={st.id}
                                  type="button"
                                  onClick={() =>
                                    updateSelected({ blockStyle: st.id })
                                  }
                                  className={cn(
                                    "rounded-md border py-1.5 text-xs font-medium transition-colors",
                                    current === st.id
                                      ? "border-[#8CFF2F] bg-[#8CFF2F]/25 font-medium text-zinc-950"
                                      : "border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                                  )}
                                >
                                  {st.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <span className="font-medium text-zinc-700">
                            Content Width
                          </span>
                          <div className="grid grid-cols-2 gap-1.5">
                            {[
                              { id: "boxed", label: "Full Row" },
                              { id: "narrow", label: "Narrow Centered" },
                            ].map((cw) => (
                              <button
                                key={cw.id}
                                type="button"
                                onClick={() =>
                                  updateSelected({ contentWidth: cw.id })
                                }
                                className={cn(
                                  "rounded-md border py-1.5 text-xs font-medium",
                                  (selectedSection.contentWidth || "boxed") ===
                                    cw.id
                                    ? "border-[#8CFF2F] bg-[#8CFF2F]/25 font-medium text-zinc-950"
                                    : "border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                                )}
                              >
                                {cw.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <span className="font-medium text-zinc-700">
                            Border Radius
                          </span>
                          <div className="grid grid-cols-4 gap-1.5">
                            {[0, 6, 12, 24].map((rad) => {
                              const current = selectedSection.borderRadius ?? 12;
                              return (
                                <button
                                  key={rad}
                                  type="button"
                                  onClick={() =>
                                    updateSelected({ borderRadius: rad })
                                  }
                                  className={cn(
                                    "rounded-md border py-1.5 text-xs font-medium transition-colors",
                                    current === rad
                                      ? "border-[#8CFF2F] bg-[#8CFF2F]/25 font-medium text-zinc-950"
                                      : "border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                                  )}
                                >
                                  {rad}px
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-zinc-700">
                              Block Background
                            </span>
                            {selectedSection.bgColor && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateSelected({
                                    bgColor: "",
                                    forceBg: false,
                                  })
                                }
                                className="text-[11px] text-zinc-400 hover:text-zinc-700"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={selectedSection.bgColor || "#ffffff"}
                              onChange={(e) =>
                                updateSelected({
                                  bgColor: e.target.value,
                                  forceBg: true,
                                })
                              }
                              aria-label="Pick block background color"
                              className="h-7 w-8 cursor-pointer rounded-md border border-zinc-200 bg-white p-0.5"
                            />
                            <div className="flex flex-wrap gap-1.5">
                              {[
                                "#ffffff",
                                "#f8fafc",
                                "#eef2ff",
                                "#ecfdf5",
                                "#fefce8",
                                "#18181b",
                              ].map((hex) => (
                                <button
                                  key={hex}
                                  type="button"
                                  onClick={() =>
                                    updateSelected({
                                      bgColor: hex,
                                      forceBg: true,
                                    })
                                  }
                                  className={cn(
                                    "h-6 w-6 rounded-md border",
                                    selectedSection.bgColor === hex
                                      ? "border-[#8CFF2F] ring-2 ring-[#8CFF2F]/40"
                                      : "border-zinc-300"
                                  )}
                                  style={{ backgroundColor: hex }}
                                  aria-label={`Background ${hex}`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-zinc-700">
                              Text Color
                            </span>
                            {selectedSection.textColor && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateSelected({ textColor: "" })
                                }
                                className="text-[11px] text-zinc-400 hover:text-zinc-700"
                              >
                                Reset
                              </button>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={selectedSection.textColor || "#18181b"}
                              onChange={(e) =>
                                updateSelected({ textColor: e.target.value })
                              }
                              aria-label="Pick block text color"
                              className="h-7 w-8 cursor-pointer rounded-md border border-zinc-200 bg-white p-0.5"
                            />
                            <div className="flex flex-wrap gap-1.5">
                              {[
                                "#18181b",
                                "#8CFF2F",
                                "#059669",
                                "#2563eb",
                                "#ffffff",
                              ].map((hex) => (
                                <button
                                  key={hex}
                                  type="button"
                                  onClick={() =>
                                    updateSelected({ textColor: hex })
                                  }
                                  className={cn(
                                    "h-6 w-6 rounded-md border",
                                    selectedSection.textColor === hex
                                      ? "border-[#8CFF2F] ring-2 ring-[#8CFF2F]/40"
                                      : "border-zinc-300"
                                  )}
                                  style={{ backgroundColor: hex }}
                                  aria-label={`Text color ${hex}`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-zinc-700">
                              Border Color
                            </span>
                            {selectedSection.borderColor && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateSelected({ borderColor: "" })
                                }
                                className="text-[11px] text-zinc-400 hover:text-zinc-700"
                              >
                                Reset
                              </button>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={selectedSection.borderColor || "#e4e4e7"}
                              onChange={(e) =>
                                updateSelected({ borderColor: e.target.value })
                              }
                              aria-label="Pick block border color"
                              className="h-7 w-8 cursor-pointer rounded-md border border-zinc-200 bg-white p-0.5"
                            />
                            <span className="font-mono text-[11px] text-zinc-500">
                              {selectedSection.borderColor || "Default"}
                            </span>
                          </div>
                        </div>
                      </>
                    )}

                    {inspectorTab === "advanced" && (
                      <>
                        <div className="flex flex-col gap-3">
                          <span className="font-semibold text-zinc-800">
                            Spacing (Padding)
                          </span>
                          <div className="flex flex-col gap-1">
                            <div className="flex justify-between text-zinc-500">
                              <span>Top</span>
                              <span>{selectedSection.paddingTop ?? 16}px</span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={96}
                              value={selectedSection.paddingTop ?? 16}
                              onChange={(e) =>
                                updateSelected({
                                  paddingTop: Number(e.target.value),
                                })
                              }
                              className="accent-[#8CFF2F]"
                            />
                          </div>
                          <div className="flex flex-col gap-1">
                            <div className="flex justify-between text-zinc-500">
                              <span>Bottom</span>
                              <span>
                                {selectedSection.paddingBottom ?? 16}px
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={96}
                              value={selectedSection.paddingBottom ?? 16}
                              onChange={(e) =>
                                updateSelected({
                                  paddingBottom: Number(e.target.value),
                                })
                              }
                              className="accent-[#8CFF2F]"
                            />
                          </div>
                          <div className="flex flex-col gap-1">
                            <div className="flex justify-between text-zinc-500">
                              <span>Left &amp; Right</span>
                              <span>{selectedSection.paddingX ?? 8}px</span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={64}
                              value={selectedSection.paddingX ?? 8}
                              onChange={(e) =>
                                updateSelected({
                                  paddingX: Number(e.target.value),
                                })
                              }
                              className="accent-[#8CFF2F]"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-2.5 pt-2">
                          <span className="font-semibold text-zinc-800">
                            Responsive Visibility
                          </span>
                          {[
                            { key: "visibleDesktop", label: "Show on Desktop" },
                            { key: "visibleTablet", label: "Show on Tablet" },
                            { key: "visibleMobile", label: "Show on Mobile" },
                          ].map((v) => {
                            const checked = selectedSection[v.key] !== false;
                            return (
                              <button
                                key={v.key}
                                type="button"
                                onClick={() =>
                                  updateSelected({ [v.key]: !checked })
                                }
                                className="flex items-center justify-between text-zinc-600"
                              >
                                <span>{v.label}</span>
                                <span
                                  className={cn(
                                    "flex h-4 w-7 items-center rounded-full p-0.5 transition-colors",
                                    checked ? "bg-[#8CFF2F]" : "bg-zinc-300"
                                  )}
                                >
                                  <span
                                    className={cn(
                                      "h-3 w-3 rounded-full bg-white transition-transform",
                                      checked && "translate-x-3"
                                    )}
                                  />
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex flex-col gap-1.5 pt-2">
                          <span className="font-semibold text-zinc-800">
                            Custom CSS
                          </span>
                          <textarea
                            rows={5}
                            placeholder={
                              "border: 1px solid #8CFF2F;\nborder-radius: 12px;\nbox-shadow: 0 8px 24px rgba(0,0,0,0.06);"
                            }
                            value={selectedSection.customCss || ""}
                            onChange={(e) =>
                              updateSelected({ customCss: e.target.value })
                            }
                            className="w-full rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-2 font-mono text-[11px] text-zinc-800 focus:border-[#8CFF2F] focus:bg-white focus:outline-none"
                          />
                          <span className="text-[10px] text-zinc-400">
                            Apply inline CSS properties directly to this block.
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </aside>

        {/* Center Live Interactive Canvas */}
        <main
          onClick={() => {
            if (mobileDrawer) setMobileDrawer(null);
          }}
          className="flex-1 overflow-y-auto p-4 sm:p-8"
        >
          <div
            style={{
              backgroundColor: builderState.pageBgColor || undefined,
              backgroundImage: builderState.pageBgImage
                ? `url('${builderState.pageBgImage}')`
                : undefined,
              backgroundSize: builderState.pageBgImage ? "cover" : undefined,
              backgroundPosition: builderState.pageBgImage
                ? "center"
                : undefined,
              fontFamily: FONT_FAMILY_MAP[builderState.fontFamily || "sans"],
            }}
            className={cn(
              "mx-auto min-h-full rounded-xl border p-4 shadow-sm transition-all duration-200 sm:p-6",
              canvasMaxWidth,
              isDark
                ? "border-zinc-800 bg-zinc-950 text-zinc-100"
                : builderState.surface === "gray"
                  ? "border-zinc-200 bg-[#F5F5F7] text-zinc-900"
                  : "border-zinc-200 bg-white text-zinc-900"
            )}
          >
            <div className="flex flex-col gap-3">
              {builderState.sections.map((section, idx) => {
                const isSelected = selectedSection?.id === section.id;
                const hiddenHere = isHiddenOnActiveDevice(section);
                if (canvasPreviewMode && hiddenHere) return null;

                return (
                  <div
                    key={section.id}
                    draggable={!canvasPreviewMode && draggableSectionId === section.id}
                    onDragStart={(e) => {
                      if (draggableSectionId !== section.id) {
                        e.preventDefault();
                        return;
                      }
                      dragRef.current = { kind: "reorder", index: idx };
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", section.id);
                    }}
                    onDragEnd={resetDragState}
                    onDragOver={(e) => {
                      if (canvasPreviewMode) return;
                      e.preventDefault();
                      if (dragOverIndex !== idx) setDragOverIndex(idx);
                    }}
                    onDragLeave={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget)) {
                        setDragOverIndex((prev) => (prev === idx ? null : prev));
                      }
                    }}
                    onDrop={(e) => {
                      if (canvasPreviewMode) return;
                      e.preventDefault();
                      handleDropOnSection(idx);
                    }}
                    onClick={() => {
                      if (canvasPreviewMode) return;
                      setSelectedId(section.id);
                      setInspectorMode("element");
                    }}
                    className={cn(
                      "group relative rounded-xl transition-all",
                      !canvasPreviewMode &&
                        (isSelected
                          ? "ring-2 ring-[#8CFF2F]"
                          : "hover:ring-1 hover:ring-[#8CFF2F]/50"),
                      !canvasPreviewMode &&
                        dragOverIndex === idx &&
                        "border-t-2 border-t-[#8CFF2F]",
                      !canvasPreviewMode && hiddenHere && "opacity-45"
                    )}
                  >
                    {/* Hidden on active device badge */}
                    {!canvasPreviewMode && hiddenHere && (
                      <div className="pointer-events-none absolute -top-2.5 left-3 z-20 rounded-md bg-zinc-900 px-2 py-0.5 text-[10px] font-medium text-zinc-200">
                        Hidden on {device}
                      </div>
                    )}

                    {/* Floating Section Controls */}
                    {!canvasPreviewMode && (
                      <div
                        className={cn(
                          "absolute -top-3 right-3 z-20 flex items-center gap-0.5 rounded-md border border-zinc-200 bg-white px-1.5 py-0.5 text-zinc-600 shadow-xs transition-opacity",
                          isSelected
                            ? "opacity-100"
                            : "opacity-0 group-hover:opacity-100"
                        )}
                      >
                        <span className="mr-1 text-[10px] font-medium text-zinc-400 select-none">
                          {section.name || section.type}
                        </span>
                        <span
                          onMouseEnter={() => setDraggableSectionId(section.id)}
                          onMouseLeave={() =>
                            setDraggableSectionId((cur) =>
                              cur === section.id ? null : cur
                            )
                          }
                          className="cursor-grab p-1 text-zinc-400 hover:text-zinc-700 active:cursor-grabbing"
                          title="Drag to reorder"
                        >
                          <GripVertical className="h-3 w-3" />
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            moveSection(idx, -1);
                          }}
                          disabled={idx === 0}
                          aria-label="Move section up"
                          title="Move up"
                          className="p-1 hover:text-zinc-900 disabled:opacity-30"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            moveSection(idx, 1);
                          }}
                          disabled={idx === builderState.sections.length - 1}
                          aria-label="Move section down"
                          title="Move down"
                          className="p-1 hover:text-zinc-900 disabled:opacity-30"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            duplicateSection(section);
                          }}
                          aria-label="Duplicate section"
                          title="Duplicate"
                          className="p-1 hover:text-zinc-950"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteSection(section.id);
                          }}
                          aria-label="Delete section"
                          title="Delete"
                          className="p-1 hover:text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    )}

                    <SectionRenderer
                      section={section}
                      displayName={userData.displayName || "Your Name"}
                      rawUsername={userData.username || "demo"}
                      profile={userData.profile}
                      projects={userData.projects}
                      isDark={isDark}
                      editable={!canvasPreviewMode}
                      previewDevice={device}
                      selectedId={selectedSection?.id}
                      onSelectChild={(childId) => {
                        setSelectedId(childId);
                        setInspectorMode("element");
                      }}
                      onDropIntoSlot={handleDropIntoSlot}
                      onUpdateChild={handleUpdateChild}
                      onDeleteChild={handleDeleteChild}
                      onMoveChild={handleMoveChild}
                      onDuplicateChild={handleDuplicateChild}
                      onUpdate={(patch) => updateSectionById(section.id, patch)}
                      onToggleDark={() =>
                        saveState({
                          ...builderState,
                          surface: isDark ? "light" : "dark",
                        })
                      }
                    />
                  </div>
                );
              })}

              {/* Drag Widget Here Dropzone */}
              {!canvasPreviewMode && (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDropActive(true);
                  }}
                  onDragLeave={() => setDropActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleDropOnZone();
                  }}
                  className={cn(
                    "mt-2 flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed py-8 transition-colors",
                    dropActive
                      ? "border-[#8CFF2F] bg-[#8CFF2F]/15"
                      : isDark
                        ? "border-zinc-800 bg-zinc-900/40"
                        : "border-zinc-300 bg-zinc-50/60"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-500">
                      <Folder className="h-4 w-4" />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        addItemToCanvas(
                          ELEMENTS_PALETTE.find((e) => e.type === "grid") ||
                            ELEMENTS_PALETTE[0]
                        )
                      }
                      title="Quick add 2-column Grid"
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#8CFF2F] text-zinc-950 shadow-xs hover:bg-[#7CE822]"
                      aria-label="Add widget"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <span className="text-xs font-medium text-zinc-500">
                    Drag widget here or click + to add a Grid
                  </span>
                </div>
              )}
            </div>
          </div>
        </main>

        {/* Right Add Elements Sidebar */}
        <aside
          className={cn(
            "w-[272px] shrink-0 flex-col border-l border-zinc-200 bg-white",
            mobileDrawer === "palette"
              ? "fixed inset-y-12 right-0 z-40 flex shadow-xl lg:static lg:shadow-none"
              : "hidden lg:flex"
          )}
        >
          <div className="border-b border-zinc-100 px-4 py-3 text-xs font-semibold text-zinc-900">
            Add Elements
          </div>

          <div className="grid grid-cols-2 border-b border-zinc-200 text-xs font-medium">
            {["elements", "blocks"].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setPaletteTab(tab)}
                className={cn(
                  "border-b-2 py-2.5 capitalize transition-colors",
                  paletteTab === tab
                    ? "border-[#8CFF2F] font-semibold text-zinc-950"
                    : "border-transparent text-zinc-500 hover:text-zinc-800"
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="p-3">
            <div className="relative">
              <Search className="absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <Input
                placeholder="Search elements..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 pl-8 text-xs"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 pb-4">
            <div className="mb-2 text-[11px] font-medium text-zinc-400">
              {paletteTab === "elements"
                ? "Drag into canvas or grid column"
                : "Live Portfolio Blocks"}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {activePalette.map((item) => {
                const Icon = item.Icon;
                return (
                  <button
                    key={item.type}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      dragRef.current = { kind: "new", item };
                      e.dataTransfer.effectAllowed = "copy";
                      e.dataTransfer.setData("text/plain", item.type);
                    }}
                    onDragEnd={resetDragState}
                    onClick={() => {
                      addItemToCanvas(item);
                      if (mobileDrawer === "palette") setMobileDrawer(null);
                    }}
                    className="flex cursor-grab flex-col items-center justify-center gap-1.5 rounded-md border border-zinc-200 bg-white p-3 text-center transition-all hover:border-[#8CFF2F] hover:bg-[#8CFF2F]/15 active:cursor-grabbing"
                  >
                    <Icon className="h-4 w-4 text-zinc-600" />
                    <span className="text-[11px] font-medium text-zinc-700">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      <LucideIconPickerDialog
        open={Boolean(iconPickerTarget)}
        onOpenChange={(open) => {
          if (!open) setIconPickerTarget(null);
        }}
        value={
          iconPickerTarget?.kind === "feature"
            ? selectedSection?.featureItems?.[iconPickerTarget.index]?.icon ||
              "Sparkles"
            : selectedSection?.buttonIcon ??
              (selectedSection?.type === "button" ? "ArrowRight" : "Sparkles")
        }
        onSelect={(iconName) => {
          if (iconPickerTarget?.kind === "feature" && selectedSection) {
            const cur = selectedSection.featureItems || [];
            const next = cur.map((it, i) =>
              i === iconPickerTarget.index ? { ...it, icon: iconName } : it
            );
            updateSelected({ featureItems: next });
          } else {
            updateSelected({ buttonIcon: iconName });
          }
          setIconPickerTarget(null);
        }}
      />

      <ConfirmDeleteDialog
        open={resetConfirmOpen}
        onOpenChange={setResetConfirmOpen}
        title="Reset Builder Canvas?"
        description="This will replace your current custom layout with the default starter blocks. You can still Undo right after resetting."
        confirmLabel="Reset Layout"
        onConfirm={() => {
          saveState(DEFAULT_BUILDER_STATE);
          setSelectedId(DEFAULT_BUILDER_STATE.sections[0]?.id || null);
          setResetConfirmOpen(false);
          toast.success("Builder reset to default starter.");
        }}
      />
    </div>
  );
}
