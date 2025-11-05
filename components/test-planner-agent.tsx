"use client";
import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Loader2,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  TestTube,
  Target,
  Sparkles,
} from "lucide-react";
import { PlannerAgentDataPart } from "@/app/api/generate-tests/route";

const badgeByStatus: Record<string, string> = {
  processing:
    "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-200 border border-blue-200/70 dark:border-blue-800/60",
  streaming:
    "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200 border border-indigo-200/70 dark:border-indigo-800/60",
  done: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200 border border-emerald-200/70 dark:border-emerald-800/60",
  error:
    "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200 border border-rose-200/70 dark:border-rose-800/60",
};

const TestPlanner: React.FC<PlannerAgentDataPart> = ({ status, data }) => {
  const scenarios = data?.scenarios ?? [];
  const [open, setOpen] = useState(true);

  // Debug logging
  useEffect(() => {
    console.log("TestPlanner - Status:", status);
    console.log("TestPlanner - Data:", data);
    console.log("TestPlanner - Scenarios:", scenarios);
  }, [status, data, scenarios]);

  // Auto-open during work, close when done; keep open on error
  useEffect(() => {
    if (status === "processing" || status === "streaming") setOpen(true);
    else if (status === "done") setOpen(false);
    else if (status === "error") setOpen(true);
  }, [status]);

  return (
    <div className="w-full mt-6 rounded-2xl border-2 border-blue-200/50 dark:border-blue-800/50 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-sm text-blue-900 dark:text-blue-100 px-6 py-5 shadow-xl">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between mb-3 text-left"
      >
        <div className="flex items-center gap-3">
          {open ? (
            <ChevronDown className="h-5 w-5 text-blue-500" />
          ) : (
            <ChevronRight className="h-5 w-5 text-blue-500" />
          )}
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-600" />
            <div className="text-sm font-semibold text-blue-800 dark:text-blue-200">
              Test Scenario Planner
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
            <div className="flex items-center gap-3 text-sm text-blue-700 dark:text-blue-300">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span className="font-medium">Analyzing requirements and creating test scenarios...</span>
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
              {scenarios.length === 0 ? (
                <div className="text-sm text-blue-600/70 dark:text-blue-400/70 italic">
                  {status === "streaming" ? "Identifying test scenarios..." : "No scenarios generated"}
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
                  {scenarios.map((scenario, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-xl border border-blue-200 dark:border-blue-800 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 px-4 py-3 shadow-sm"
                    >
                      <div className="flex items-start gap-2">
                        <div className="mt-0.5 h-6 w-6 flex items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 text-white text-sm font-bold shadow-sm">
                          {i + 1}
                        </div>
                        <div className="flex-1">
                          <div className="font-bold text-sm text-blue-900 dark:text-blue-100">
                            {scenario?.title ?? "Test scenario"}
                          </div>
                          {scenario?.description ? (
                            <p className="mt-2 text-sm text-blue-700 dark:text-blue-300 line-clamp-3 whitespace-pre-wrap leading-relaxed">
                              {scenario.description}
                            </p>
                          ) : (
                            <div className="mt-2 h-4 w-2/3 rounded-full bg-blue-200 dark:bg-blue-700 animate-pulse" />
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
              Something went wrong while planning your test scenarios. Let&apos;s try again!
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TestPlanner;
