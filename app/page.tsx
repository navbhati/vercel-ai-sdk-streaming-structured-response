"use client";
import React from "react";
import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { MyUIMessage } from "./api/generate-tests/route";
import { TestTube, Code, Sparkles, Target } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import TestPlannerAgent from "@/components/test-planner-agent";
import TestCaseAgent from "@/components/test-case-agent";

export default function Home() {
  const { messages, sendMessage } = useChat<MyUIMessage>({
    transport: new DefaultChatTransport({
      api: "/api/generate-tests",
    }),
  });

  const [prompt, setPrompt] = useState("");
  const hasMessages = messages.length > 0;
  const submitTestRequest = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = prompt.trim();
    if (!text) return;
    sendMessage({
      parts: [
        {
          type: "text",
          text,
        },
      ],
    });
    setPrompt("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-950/20 dark:via-indigo-950/20 dark:to-purple-950/20">
      {/* Header with transitions */}
      <AnimatePresence mode="wait">
        {!hasMessages && (
          <motion.div
            key="welcome-header"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="text-center py-12 px-6"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="flex items-center justify-center gap-3 mb-4"
            >
              <div className="p-3 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg">
                <TestTube className="h-8 w-8" />
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Test Case Generator
              </h1>
            </motion.div>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-lg text-blue-700 dark:text-blue-300 max-w-2xl mx-auto leading-relaxed"
            >
              Your AI-powered test case generator. Describe your feature or application, 
              and I&apos;ll create comprehensive end-to-end test scenarios with detailed 
              steps and Playwright automation code.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex items-center justify-center gap-2 mt-4 text-blue-600 dark:text-blue-400"
            >
              <Sparkles className="h-4 w-4" />
              <span className="text-sm font-medium">
                Where requirements meet comprehensive testing
              </span>
              <Target className="h-4 w-4 fill-current" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.main className={"max-w-7xl mx-auto px-6 py-6"}>
        {/* Two Column Layout when messages exist */}
        <AnimatePresence mode="wait">
          {hasMessages ? (
            <motion.div
              key="chat-layout"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-80px)]"
            >
              {/* Left Column - User Messages & Input */}
              <div className="flex flex-col">
                <div className="bg-white/80 dark:bg-neutral-900/80 backdrop-blur-sm rounded-2xl border border-blue-200/50 dark:border-blue-800/50 shadow-xl mb-4">
                  <div className="p-4 border-b border-blue-200/50 dark:border-blue-800/50">
                    <div className="flex items-center gap-2">
                      <Code className="h-4 w-4 text-blue-600" />
                      <h3 className="font-semibold text-blue-900 dark:text-blue-100">
                        Your Test Requirements
                      </h3>
                    </div>
                  </div>
                  <div className="p-4 max-h-96 overflow-y-auto space-y-3">
                    {messages
                      .filter((message) => message.role === "user")
                      .map((message, messageIndex) =>
                        message.parts.map((part, partIndex) => {
                          if (part.type === "text") {
                            return (
                              <div
                                key={`user-${messageIndex}-${partIndex}`}
                                className="rounded-xl border border-blue-200 dark:border-blue-800 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 p-4 shadow-sm"
                              >
                                <div className="flex items-center gap-2 mb-2">
                                  <Code className="h-3 w-3 text-blue-600" />
                                  <span className="text-xs font-medium text-blue-700 dark:text-blue-300">
                                    Test Request
                                  </span>
                                </div>
                                <p className="text-sm text-blue-800 dark:text-blue-200 leading-relaxed">
                                  {part.text}
                                </p>
                              </div>
                            );
                          }
                          return null;
                        })
                      )}
                  </div>
                </div>

                {/* Input Form */}
                <div className="bg-white/80 dark:bg-neutral-900/80 backdrop-blur-sm rounded-2xl p-4 shadow-xl border border-blue-200/50 dark:border-blue-800/50">
                  <form onSubmit={submitTestRequest}>
                    <textarea
                      name="prompt"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="Add another test requirement..."
                      className="w-full h-20 rounded-xl border-2 border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/30 px-3 py-2 text-sm text-blue-900 dark:text-blue-100 placeholder-blue-500 dark:placeholder-blue-400 resize-none outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-200"
                    />
                    <button
                      type="submit"
                      disabled={!prompt.trim()}
                      className="mt-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-sm font-medium hover:from-blue-600 hover:to-indigo-600 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl flex items-center gap-2"
                    >
                      <Sparkles className="h-3 w-3" />
                      Generate Tests
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Column - Assistant Responses */}
              <div className="bg-white/80 dark:bg-neutral-900/80 backdrop-blur-sm rounded-2xl border border-blue-200/50 dark:border-blue-800/50 shadow-xl max-h-[calc(100vh-140px)] flex flex-col">
                <div className="p-4 border-b border-blue-200/50 dark:border-blue-800/50 flex-shrink-0">
                  <div className="flex items-center gap-2">
                    <TestTube className="h-4 w-4 text-blue-600" />
                    <h3 className="font-semibold text-blue-900 dark:text-blue-100">
                      Test Case Generation
                    </h3>
                  </div>
                </div>
                <div className="p-4 flex-1 overflow-y-auto space-y-4">
                  {messages
                    .filter((message) => message.role === "assistant")
                    .map((message) =>
                      message.parts.map((part, index) => {
                        switch (part.type) {
                          case "data-planner-agent": {
                            const status = part?.data?.status;
                            const plan = part?.data?.data;
                            return (
                              <TestPlannerAgent
                                key={part.id}
                                status={status}
                                data={plan}
                              />
                            );
                          }
                          case "data-test-agent": {
                            const testData = part?.data;
                            return (
                              <TestCaseAgent
                                key={part.id}
                                outlineStatus={
                                  testData?.outlineStatus || "processing"
                                }
                                contentStatus={
                                  testData?.contentStatus || "processing"
                                }
                                title={testData?.title || ""}
                                description={testData?.description || ""}
                                outline={testData?.outline || ""}
                                content={testData?.content || ""}
                              />
                            );
                          }
                          default:
                            return null;
                        }
                      })
                    )}
                </div>
              </div>
            </motion.div>
          ) : (
            /* Centered Layout for first time */
            <motion.div
              key="welcome-layout"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="max-w-4xl mx-auto pb-12"
            >
              {/* Test Input */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="bg-white/80 dark:bg-neutral-900/80 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-blue-200/50 dark:border-blue-800/50 mb-8"
              >
                <div className="flex items-center gap-3 mb-4">
                  <Code className="h-5 w-5 text-blue-600" />
                  <h2 className="text-lg font-semibold text-blue-900 dark:text-blue-100">
                    What feature would you like to test?
                  </h2>
                </div>
                <form onSubmit={submitTestRequest} className="relative">
                  <textarea
                    name="prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe your application feature, user flow, or functionality that needs testing. For example: 'User registration flow with email verification' or 'E-commerce checkout process with payment integration'..."
                    className="w-full h-24 rounded-xl border-2 border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/30 px-4 py-3 text-blue-900 dark:text-blue-100 placeholder-blue-500 dark:placeholder-blue-400 resize-none outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-200"
                  />
                  <button
                    type="submit"
                    disabled={!prompt.trim()}
                    className="mt-3 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-medium hover:from-blue-600 hover:to-indigo-600 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl flex items-center gap-2"
                  >
                    <Sparkles className="h-4 w-4" />
                    Generate Test Cases
                  </button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Legacy message display - only show when no messages for fallback */}
        {!hasMessages && (
          <div className="mt-6 space-y-4" aria-live="polite" aria-busy="false">
            {/* This section is now handled by the conditional layout above */}
          </div>
        )}
      </motion.main>

      {/* Footer - only show when no messages */}
      <AnimatePresence>
        {!hasMessages && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, delay: 0.5 }}
            className="text-center py-8 px-6"
          >
            <p className="text-sm text-blue-600/70 dark:text-blue-400/70">
              Every great application begins with comprehensive testing. Let&apos;s ensure yours is bulletproof.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
