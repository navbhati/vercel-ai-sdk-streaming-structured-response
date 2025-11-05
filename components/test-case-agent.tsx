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
  FileText,
  Sparkles,
  Eye,
  Activity,
  Code,
  PlayCircle,
} from "lucide-react";
import { TestCaseDataPart } from "@/app/api/generate-tests/route";
import { marked } from "marked";

const badgeByStatus: Record<string, string> = {
  processing:
    "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-200 border border-blue-200/70 dark:border-blue-800/60",
  streaming:
    "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200 border border-indigo-200/70 dark:border-indigo-800/60",
  done: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200 border border-emerald-200/70 dark:border-emerald-800/60",
  error:
    "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200 border border-rose-200/70 dark:border-rose-800/60",
};

const TestCaseAgent: React.FC<TestCaseDataPart> = ({
  outlineStatus,
  contentStatus,
  title,
  description,
  outline,
  content,
}) => {
  const [open, setOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'progress' | 'result'>('progress');

  // Auto-open during work, close when completely done, set default tab
  useEffect(() => {
    if (
      outlineStatus === "processing" ||
      outlineStatus === "streaming" ||
      contentStatus === "processing" ||
      contentStatus === "streaming"
    ) {
      setOpen(true);
      setActiveTab('progress');
    } else if (outlineStatus === "done" && contentStatus === "done") {
      setActiveTab('result');
    }
  }, [outlineStatus, contentStatus]);

  const getOverallStatus = () => {
    if (outlineStatus === "error" || contentStatus === "error") return "error";
    if (outlineStatus === "done" && contentStatus === "done") return "done";
    if (contentStatus === "streaming") return "streaming";
    if (outlineStatus === "streaming") return "streaming";
    return "processing";
  };

  const overallStatus = getOverallStatus();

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
            <TestTube className="h-5 w-5 text-blue-600" />
            <div className="text-sm font-semibold text-blue-800 dark:text-blue-200">
              Test Case Writer
            </div>
          </div>
        </div>
        <div
          className={`flex items-center gap-1 text-[11px] px-2 py-1 rounded-full ${badgeByStatus[overallStatus]}`}
        >
          {overallStatus === "done" && <CheckCircle2 className="h-4 w-4" />}
          {overallStatus === "error" && <AlertCircle className="h-4 w-4" />}
          {overallStatus === "streaming" && (
            <Sparkles className="h-4 w-4" />
          )}
          <span className="capitalize font-medium">{overallStatus}</span>
        </div>
      </button>

      {/* Collapsed View - Show title and description */}
      {!open && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-blue-200 dark:border-blue-800 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 p-4"
        >
          <h3 className="font-bold text-blue-900 dark:text-blue-100 mb-1">
            {title}
          </h3>
          <p className="text-sm text-blue-700 dark:text-blue-300 leading-relaxed">
            {description}
          </p>
        </motion.div>
      )}

      <AnimatePresence initial={false} mode="popLayout">
        {open && (
          <motion.div
            key="test-content"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="space-y-4">
              {/* Test Scenario Header */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="rounded-xl border border-blue-200 dark:border-blue-800 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 px-5 py-4 shadow-sm"
              >
                <h3 className="font-bold text-xl text-blue-900 dark:text-blue-100 mb-3">
                  {title}
                </h3>
                <p className="text-blue-700 dark:text-blue-300 leading-relaxed">
                  {description}
                </p>
              </motion.div>

              {/* Tabs */}
              <div className="flex space-x-1 bg-blue-100/50 dark:bg-blue-950/30 p-1 rounded-xl">
                <button
                  onClick={() => setActiveTab('progress')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    activeTab === 'progress'
                      ? 'bg-white dark:bg-neutral-800 text-blue-900 dark:text-blue-100 shadow-sm'
                      : 'text-blue-700 dark:text-blue-300 hover:text-blue-900 dark:hover:text-blue-100'
                  }`}
                >
                  <Activity className="h-4 w-4" />
                  Progress
                </button>
                <button
                  onClick={() => setActiveTab('result')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    activeTab === 'result'
                      ? 'bg-white dark:bg-neutral-800 text-blue-900 dark:text-blue-100 shadow-sm'
                      : 'text-blue-700 dark:text-blue-300 hover:text-blue-900 dark:hover:text-blue-100'
                  }`}
                  disabled={overallStatus !== 'done'}
                >
                  <Eye className="h-4 w-4" />
                  Test Cases
                  {overallStatus !== 'done' && (
                    <span className="text-xs opacity-50">(pending)</span>
                  )}
                </button>
              </div>

              {/* Tab Content */}
              <AnimatePresence mode="wait">
                {activeTab === 'progress' && (
                  <motion.div
                    key="progress-tab"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    {/* Progress Steps */}
                    <div className="space-y-3">
                      {/* Outline Phase */}
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: 0.1 }}
                        className="flex items-start gap-3"
                      >
                        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950/60 border-2 border-blue-200 dark:border-blue-800 shadow-sm">
                          {outlineStatus === "processing" && (
                            <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />
                          )}
                          {outlineStatus === "streaming" && (
                            <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />
                          )}
                          {outlineStatus === "done" && (
                            <CheckCircle2 className="h-5 w-5 text-blue-600" />
                          )}
                          {outlineStatus === "error" && (
                            <AlertCircle className="h-4 w-4 text-red-600" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <FileText className="h-5 w-5 text-blue-600" />
                            <span className="font-semibold text-blue-900 dark:text-blue-100">
                              Test Case Outline
                            </span>
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full ${badgeByStatus[outlineStatus]}`}
                            >
                              {outlineStatus === "processing" &&
                                "Planning test cases..."}
                              {outlineStatus === "streaming" &&
                                "Creating test outline..."}
                              {outlineStatus === "done" && "Complete"}
                              {outlineStatus === "error" && "Error"}
                            </span>
                          </div>
                          {outline && outlineStatus === "streaming" && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-neutral-800 rounded-md p-3 mt-2 max-h-32 overflow-y-auto"
                            >
                              <div
                                dangerouslySetInnerHTML={{
                                  __html: marked.parse(outline),
                                }}
                                className="whitespace-pre-wrap prose-sm prose prose-stone"
                              ></div>
                              <div className="flex items-center gap-2 mt-3 text-xs text-blue-600 font-medium">
                                <Loader2 className="h-3 w-3 animate-spin" />
                                Streaming...
                              </div>
                            </motion.div>
                          )}
                          {outline && outlineStatus === "done" && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-neutral-800 rounded-md p-3 mt-2 max-h-32 overflow-y-auto"
                            >
                              <div
                                dangerouslySetInnerHTML={{
                                  __html: marked.parse(outline),
                                }}
                                className="whitespace-pre-wrap prose-sm prose-stone"
                              ></div>
                            </motion.div>
                          )}
                        </div>
                      </motion.div>

                      {/* Content Phase */}
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: 0.2 }}
                        className="flex items-start gap-3"
                      >
                        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-950/60 border-2 border-indigo-200 dark:border-indigo-800 shadow-sm">
                          {contentStatus === "processing" && (
                            <Loader2 className="h-5 w-5 text-indigo-600 animate-spin" />
                          )}
                          {contentStatus === "streaming" && (
                            <Loader2 className="h-5 w-5 text-indigo-600 animate-spin" />
                          )}
                          {contentStatus === "done" && (
                            <CheckCircle2 className="h-5 w-5 text-indigo-600" />
                          )}
                          {contentStatus === "error" && (
                            <AlertCircle className="h-4 w-4 text-red-600" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <Code className="h-5 w-5 text-indigo-600" />
                            <span className="font-semibold text-blue-900 dark:text-blue-100">
                              Test Cases & Automation
                            </span>
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full ${badgeByStatus[contentStatus]}`}
                            >
                              {contentStatus === "processing" &&
                                "Preparing test cases..."}
                              {contentStatus === "streaming" && "Writing test cases..."}
                              {contentStatus === "done" && "Complete"}
                              {contentStatus === "error" && "Error"}
                            </span>
                          </div>
                          {content && contentStatus === "streaming" && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-neutral-800 rounded-md p-3 mt-2 max-h-48 overflow-y-auto"
                            >
                              <div
                                dangerouslySetInnerHTML={{
                                  __html: marked.parse(content),
                                }}
                                className="whitespace-pre-wrap prose-sm prose-stone"
                              ></div>
                              <div className="flex items-center gap-2 mt-3 text-xs text-indigo-600 font-medium">
                                <Loader2 className="h-3 w-3 animate-spin" />
                                Streaming...
                              </div>
                            </motion.div>
                          )}
                          {content && contentStatus === "done" && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-neutral-800 rounded-md p-3 mt-2 max-h-48 overflow-y-auto"
                            >
                              <div
                                dangerouslySetInnerHTML={{
                                  __html: marked.parse(content),
                                }}
                                className="whitespace-pre-wrap prose-sm prose-stone"
                              ></div>
                            </motion.div>
                          )}
                        </div>
                      </motion.div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'result' && overallStatus === 'done' && (
                  <motion.div
                    key="result-tab"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    {/* Final Test Cases */}
                    <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-950/30 dark:via-indigo-950/30 dark:to-purple-950/30 p-6">
                      {content && (
                        <div className="prose prose-stone dark:prose-invert max-w-none">
                          <div
                            dangerouslySetInnerHTML={{ __html: marked.parse(content) }}
                          />
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TestCaseAgent;
