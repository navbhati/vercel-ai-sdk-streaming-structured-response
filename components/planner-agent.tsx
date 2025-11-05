"use client";
import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Loader2,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import { PlannerAgentDataPart } from "@/app/api/generate-story/route";

const badgeByStatus: Record<string, string> = {
  processing:
    "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-200 border border-amber-200/70 dark:border-amber-800/60",
  streaming:
    "bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-200 border border-orange-200/70 dark:border-orange-800/60",
  done: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200 border border-emerald-200/70 dark:border-emerald-800/60",
  error:
    "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200 border border-rose-200/70 dark:border-rose-800/60",
};

const Planner: React.FC<PlannerAgentDataPart> = ({ status, data }) => {
  const stories = data?.stories ?? [];
  const [open, setOpen] = useState(true);

  // Auto-open during work, close when done; keep open on error
  useEffect(() => {
    if (status === "processing" || status === "streaming") setOpen(true);
    else if (status === "done") setOpen(false);
    else if (status === "error") setOpen(true);
  }, [status]);

  return (
    <div className="w-full mt-6 rounded-2xl border-2 border-amber-200/50 dark:border-amber-800/50 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-sm text-amber-900 dark:text-amber-100 px-6 py-5 shadow-xl">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between mb-3 text-left"
      >
        <div className="flex items-center gap-3">
          {open ? (
            <ChevronDown className="h-5 w-5 text-amber-500" />
          ) : (
            <ChevronRight className="h-5 w-5 text-amber-500" />
          )}
          <div className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-amber-600" />
            <div className="text-sm font-semibold text-amber-800 dark:text-amber-200">
              Story Planner
            </div>
          </div>
        </div>
        <div
          className={`flex items-center gap-1 text-[11px] px-2 py-1 rounded-full ${
            badgeByStatus[status ?? "processing"]
          }`}
        >
          {status === "done" && <CheckCircle2 className="h-4 w-4" />}
          {status === "error" && <AlertCircle className="h-4 w-4" />}
          {status === "streaming" && <Sparkles className="h-4 w-4" />}
          <span className="capitalize font-medium">{status ?? "processing"}</span>
        </div>
      </button>

      <AnimatePresence initial={false} mode="popLayout">
        {open && status === "processing" && (
          <motion.div
            key="processing"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="flex items-center gap-3 text-sm text-amber-700 dark:text-amber-300">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span className="font-medium">Crafting your story collection...</span>
            </div>
          </motion.div>
        )}

        {open && (status === "streaming" || status === "done") && (
          <motion.div
            key="content"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <div className="space-y-3">
              {stories.length === 0 ? (
                <div className="text-sm text-amber-600/70 dark:text-amber-400/70 italic">
                  Gathering inspiration...
                </div>
              ) : (
                <motion.div
                  variants={{
                    show: { transition: { staggerChildren: 0.04 } },
                  }}
                  initial={"show"}
                  animate={"show"}
                  className="space-y-3"
                >
                  {stories.map((s, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-xl border border-amber-200 dark:border-amber-800 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 px-4 py-3 shadow-sm"
                    >
                      <div className="flex items-start gap-2">
                        <div className="mt-0.5 h-6 w-6 flex items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-500 text-white text-sm font-bold shadow-sm">
                          {i + 1}
                        </div>
                        <div className="flex-1">
                          <div className="font-bold text-sm text-amber-900 dark:text-amber-100">
                            {s?.title ?? "Untitled story"}
                          </div>
                          {s?.description ? (
                            <p className="mt-2 text-sm text-amber-700 dark:text-amber-300 line-clamp-3 whitespace-pre-wrap leading-relaxed">
                              {s.description}
                            </p>
                          ) : (
                            <div className="mt-2 h-4 w-2/3 rounded-full bg-amber-200 dark:bg-amber-700 animate-pulse" />
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>
          </motion.div>
        )}

        {open && status === "error" && (
          <motion.div
            key="error"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="text-sm text-rose-600 dark:text-rose-400 font-medium">
              Something went wrong while planning your stories. Let&apos;s try again!
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
export default Planner;
