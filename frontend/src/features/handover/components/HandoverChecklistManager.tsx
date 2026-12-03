import { useState, useEffect, useCallback } from "react";
import { useDispatch } from "react-redux";
import { 
    getAllCheckListName, 
    getHanoverCheckListByProjectId, 
    bulkCreateHandoverCheckList,
    deleteHandoverCheckList,
    generateChecklistService
} from "@/api/services/handover.checklist.service";
import type {
    IChekListResponce,
    IHandOverCheckListResponce,
} from "@/types/handover/handoverChecklist.type";
import type { IProjectFullDetailsResponse } from "@/types/project/project.type";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface Props {
    projectId: number;
    project?: IProjectFullDetailsResponse; 
    onOpenAddOther?: (title: string) => void; 
}

const SparklesIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
        <path d="M5 3v4M3 5h4" />
    </svg>
);

const TrashIcon = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);

const CrossIcon = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const HandoverChecklistManager = ({ projectId, project, onOpenAddOther }: Props) => {
    const dispatch = useDispatch();

    const [dbCategories, setDbCategories] = useState<IChekListResponce[]>([]);
    const [savedCategories, setSavedCategories] = useState<IHandOverCheckListResponce[]>([]);
    const [stagedCategories, setStagedCategories] = useState<string[]>([]);
    const [customCategoryInput, setCustomCategoryInput] = useState<string>("");
    
    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        fetchDbCategories();
        fetchProjectCategories();
    }, [projectId]);

    const fetchDbCategories = async () => {
        try {
            const res = (await getAllCheckListName(dispatch)) as any;
            if (res?.Success && res?.Result) setDbCategories(res.Result);
        } catch (error) {
            console.error("Failed to load seeded categories", error);
        }
    };

    const fetchProjectCategories = async () => {
        try {
            const res = (await getHanoverCheckListByProjectId(dispatch, projectId)) as any;
            if (res?.Success && res?.Result) setSavedCategories(res.Result);
        } catch (error) {
            console.error("Failed to load project categories", error);
        }
    };

    const handleStageCategory = (categoryName: string) => {
        if (
            savedCategories.some((item) => item.category === categoryName) ||
            stagedCategories.includes(categoryName)
        ) return; 

        setStagedCategories((prev) => [...prev, categoryName]);
    };

    const handleCustomSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedInput = customCategoryInput.trim();
        if (!trimmedInput) return;

        if (onOpenAddOther) {
            onOpenAddOther(trimmedInput);
        } else {
            handleStageCategory(trimmedInput);
        }
        setCustomCategoryInput("");
    };

    const handleRemoveStaged = useCallback((categoryName: string) => {
        setStagedCategories((prev) => prev.filter((item) => item !== categoryName));
    }, []);

    const handleDeleteSaved = async (id: number) => {
        try {
            const res = (await deleteHandoverCheckList(dispatch, projectId, id)) as any;
            if (res?.Success) {
                setSavedCategories((prev) => prev.filter((item) => item.id !== id));
            }
        } catch (error) {
            console.error("Failed to delete category", error);
        }
    };

    const handleBulkSubmit = async () => {
        if (stagedCategories.length === 0) return;
        const payload = stagedCategories.map((cat) => ({ category: cat, isChecked: false }));
        try {
            const res = (await bulkCreateHandoverCheckList(dispatch, projectId, payload)) as any;
            if (res?.Success) {
                setStagedCategories([]);
                fetchProjectCategories();
            }
        } catch (error) {
            console.error("Failed to bulk insert categories", error);
        }
    };

    const handleGenerateChecklist = async () => {
        if (savedCategories.length > 0) {
            const confirm = window.confirm(
                "Generating a new checklist will replace your current items. Do you want to continue?"
            );
            if (!confirm) return;
        }

        setIsGenerating(true);
        try {
            const res = await generateChecklistService(dispatch, projectId) as any;
            if (res?.Success) {
                setStagedCategories([]);
                fetchProjectCategories(); 
            }
        } catch (error) {
            console.error("Failed to generate checklist", error);
        } finally {
            setIsGenerating(false);
        }
    };

    const calculateScore = () => {
        if (!project) return 0;
        let score = 0;
        if (project.repository) score += 20;
        if (project.architecture && project.architecture.length > 0) score += 20;
        if (project.backup && project.backup.length > 0) score += 20;
        if ((project.knownIssue && project.knownIssue.length > 0) || (project.pendingTask && project.pendingTask.length > 0)) score += 20;
        if (project.others && project.others.length > 0) score += 20;
        return score;
    };
    const readinessScore = calculateScore();

    return (
        <div className="flex flex-col gap-4 md:flex-row">
            {/* LEFT PANEL */}
            <div className="flex max-h-[600px] w-full flex-col rounded-2xl border border-white/[0.06] bg-ink-900 p-5 shadow-[0_20px_40px_-24px_rgba(0,0,0,0.6)] md:w-1/3">
                <h3 className="mb-3 border-b border-white/[0.06] pb-3 text-xs font-semibold uppercase tracking-widest text-ink-400">
                    Available Categories
                </h3>

                <div className="custom-scrollbar flex flex-1 flex-col gap-2 overflow-y-auto pr-1">
                    {dbCategories.map((cat) => {
                        const isSaved = savedCategories.some((c) => c.category === cat.categoryName);
                        const isStaged = stagedCategories.includes(cat.categoryName);
                        const isAdded = isSaved || isStaged;

                        return (
                            <button
                                key={cat.id}
                                onClick={() => handleStageCategory(cat.categoryName)}
                                disabled={isAdded}
                                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-sm font-medium transition-all ${
                                    isAdded
                                        ? "cursor-not-allowed border-emerald-500/30 bg-emerald-500/10 text-emerald-300 opacity-80"
                                        : "border-white/[0.06] bg-ink-850 text-ink-200 hover:border-bloom-500/40 hover:bg-white/[0.04] hover:text-ink-100"
                                }`}
                            >
                                <span className="truncate">{cat.categoryName}</span>
                                {!isAdded && <span className="ml-2 font-bold text-bloom-400">+</span>}
                                {isAdded && <span className="ml-2 font-bold text-emerald-400">✓</span>}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* RIGHT PANEL */}
            <div className="flex max-h-[600px] w-full flex-col rounded-2xl border border-white/[0.06] bg-ink-900 p-5 shadow-[0_20px_40px_-24px_rgba(0,0,0,0.6)] md:w-2/3">
                
                {/* Score & Generate Section */}
                <div className="mb-5 flex-shrink-0 border-b border-white/[0.06] pb-5">
                    {project && (
                        <div className="mb-4">
                            <div className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-ink-400">
                                <span>Project Readiness Score</span>
                                <span className={readinessScore === 100 ? "text-emerald-500" : "text-bloom-400"}>
                                    {readinessScore}%
                                </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-ink-800">
                                <div
                                    className={`h-full rounded-full transition-all duration-500 ${readinessScore === 100 ? "bg-emerald-500" : "bg-bloom-500"}`}
                                    style={{ width: `${readinessScore}%` }}
                                />
                            </div>
                        </div>
                    )}

                    <div className="flex flex-col gap-3 rounded-xl border border-bloom-500/30 bg-bloom-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h4 className="text-sm font-semibold text-bloom-100">Auto-Generate from Project</h4>
                            <p className="mt-1 text-xs text-bloom-200/70">
                                Create the checklist using items you already filled up.
                            </p>
                        </div>
                        <Button
                            variant="primary"
                            onClick={handleGenerateChecklist}
                            loading={isGenerating}
                            disabled={isGenerating}
                            className="shrink-0"
                        >
                            <SparklesIcon className="mr-2 h-4 w-4" />
                            {isGenerating ? "Generating..." : "Generate Checklist"}
                        </Button>
                    </div>
                </div>

                <div className="mb-4 flex flex-shrink-0 flex-col justify-between gap-3 border-b border-white/[0.06] pb-3 sm:flex-row sm:items-center">
                    <h2 className="text-base font-semibold text-ink-100">Project Checklists</h2>

                    <form onSubmit={handleCustomSubmit} className="flex w-full gap-2 sm:w-auto">
                        <Input
                            name="customCategory"
                            placeholder="Add missing detail..."
                            value={customCategoryInput}
                            onChange={(e) => setCustomCategoryInput(e.target.value)}
                            className="w-full sm:w-56"
                        />
                        <Button type="submit" variant="bloom" size="md" disabled={!customCategoryInput.trim()}>
                            Add
                        </Button>
                    </form>
                </div>

                {/* SCROLLABLE LIST CONTAINER */}
                <div className="custom-scrollbar grid flex-1 grid-cols-1 content-start gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                    
                    {/* Staged Items - Amber Tint */}
                    {stagedCategories.map((cat, index) => (
                        <div
                            key={`staged-${index}`}
                            className="flex items-center justify-between rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 transition-colors"
                        >
                            <p className="truncate text-sm font-medium text-amber-100">
                                {cat}{" "}
                                <span className="ml-1 text-[10px] font-normal uppercase text-amber-500/80">
                                    (Pending)
                                </span>
                            </p>
                            <button
                                onClick={() => handleRemoveStaged(cat)}
                                className="flex items-center justify-center rounded p-1.5 text-red-500 transition-colors hover:bg-red-500/20 hover:text-red-400"
                                title="Remove item"
                            >
                                <CrossIcon className="h-4 w-4" />
                            </button>
                        </div>
                    ))}

                    {/* Saved Items - Green/Emerald Tint */}
                    {savedCategories.map((item) => (
                        <div
                            key={item.id}
                            className="flex items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 hover:bg-emerald-500/20 transition-colors"
                        >
                            <p className="truncate text-sm font-medium text-emerald-100" title={item.category}>
                                {item.category}
                            </p>
                            <button
                                onClick={() => handleDeleteSaved(item.id)}
                                className="flex items-center justify-center rounded p-1.5 text-red-500 transition-colors hover:bg-red-500/20 hover:text-red-400"
                                title="Delete saved item"
                            >
                                <TrashIcon className="h-4 w-4" />
                            </button>
                        </div>
                    ))}

                    {stagedCategories.length === 0 && savedCategories.length === 0 && (
                        <div className="col-span-full rounded-xl border border-dashed border-white/[0.08] py-8 text-center text-sm text-ink-500">
                            No categories added yet. Select from the left, generate from project, or add a custom one.
                        </div>
                    )}
                </div>

                {stagedCategories.length > 0 && (
                    <div className="mt-3 flex-shrink-0 flex justify-end border-t border-white/[0.06] pt-3">
                        <Button
                            variant="primary"
                            onClick={handleBulkSubmit}
                            className="w-full sm:w-auto"
                        >
                            Submit {stagedCategories.length} Item(s)
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default HandoverChecklistManager;