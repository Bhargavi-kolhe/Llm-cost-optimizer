
"use client";

import { useEffect, useState } from "react";
import {
  createWorkload,
  PROVIDERS,
  TASK_TYPES,
  QUALITY_REQUIREMENTS,
  type Workload,
} from "@/lib/workload";
import { getModelsByProvider } from "@/lib/model";
const STORAGE_KEY = "tokenwise-workloads-v1";

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

const labelClass = "block text-sm font-medium text-slate-700";

export default function Home() {
  const [workloads, setWorkloads] = useState<Workload[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Restore saved workloads when the page loads.
  
useEffect(() => {
  let cancelled = false;

  const saved = localStorage.getItem(STORAGE_KEY);
  let initialWorkloads: Workload[];

  try {
    const parsed: unknown = saved ? JSON.parse(saved) : null;

    initialWorkloads = Array.isArray(parsed)
      ? parsed
      : [createWorkload()];
  } catch {
    initialWorkloads = [createWorkload()];
  }

  queueMicrotask(() => {
    if (!cancelled) {
      setWorkloads(initialWorkloads);
      setHydrated(true);
    }
  });

  return () => {
    cancelled = true;
  };
}, []);

  // Save whenever workloads change.
  useEffect(() => {
    if (!hydrated) return;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));
  }, [workloads, hydrated]);

  const addWorkload = () => {
    setWorkloads((previous) => [...previous, createWorkload()]);
  };

  const updateWorkload = (
    id: string,
    updates: Partial<Workload>
  ) => {
    setWorkloads((previous) =>
      previous.map((workload) =>
        workload.id === id
          ? { ...workload, ...updates }
          : workload
      )
    );
  };

  const removeWorkload = (id: string) => {
    setWorkloads((previous) =>
      previous.filter((workload) => workload.id !== id)
    );
  };

  const totalRequests = workloads.reduce(
    (total, workload) => total + workload.requestsPerMonth,
    0
  );

  const totalInputTokens = workloads.reduce(
    (total, workload) =>
      total +
      workload.requestsPerMonth * workload.inputTokens,
    0
  );

  const totalOutputTokens = workloads.reduce(
    (total, workload) =>
      total +
      workload.requestsPerMonth * workload.outputTokens,
    0
  );

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500">
        Loading your workloads...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-slate-200 bg-white p-6 lg:block">
        <div className="mb-12 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold text-white">
            T
          </div>
          <div>
            <h1 className="font-bold">TokenWise</h1>
            <p className="text-xs text-slate-400">LLM Cost Optimizer</p>
          </div>
        </div>

        <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-slate-400">
          Workspace
        </p>

        <nav className="space-y-2">
          <a href="#" className="block rounded-xl bg-indigo-50 px-4 py-3 font-semibold text-indigo-700">
            ▦ Overview
          </a>
          <a href="#workloads" className="block rounded-xl px-4 py-3 text-slate-500 hover:bg-slate-50">
            ◈ Workloads
          </a>
          <a href="#summary" className="block rounded-xl px-4 py-3 text-slate-500 hover:bg-slate-50">
            ✧ Usage summary
          </a>
        </nav>

        <div className="absolute bottom-6 left-6 right-6 rounded-xl bg-indigo-50 p-4">
          <p className="text-sm font-semibold text-indigo-900">
            Optimize smarter.
          </p>
          <p className="mt-1 text-xs leading-5 text-indigo-600">
            Understand your AI spending and find opportunities to save.
          </p>
        </div>
      </aside>

      <main className="lg:ml-64">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5 sm:px-10">
          <div>
            <p className="text-sm text-slate-400">Workspace / Overview</p>
            <h2 className="mt-1 text-xl font-bold">Workload Overview</h2>
          </div>
          <span className="rounded-full bg-green-50 px-3 py-2 text-xs font-semibold text-green-700">
            ● Autosave enabled
          </span>
        </header>

        <div className="mx-auto max-w-7xl space-y-8 p-6 sm:p-10">
          <section>
            <p className="text-sm font-medium text-indigo-600">
              LLM COST OPTIMIZATION
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              Understand your AI workload.
            </h1>
            <p className="mt-2 text-slate-500">
              Add your workloads to discover where your LLM spending can be optimized.
            </p>
          </section>

          <section id="summary" className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Total workloads</p>
              <h3 className="mt-2 text-3xl font-bold">
                {workloads.length}
              </h3>
              <p className="mt-2 text-xs text-slate-400">
                Separate AI use cases
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Monthly requests</p>
              <h3 className="mt-2 text-3xl font-bold">
                {totalRequests.toLocaleString("en-US")}
              </h3>
              <p className="mt-2 text-xs text-slate-400">
                Across all workloads
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Monthly tokens</p>
              <h3 className="mt-2 text-3xl font-bold text-indigo-600">
                {(
                  (totalInputTokens + totalOutputTokens) /
                  1000000
                ).toFixed(2)}M
              </h3>
              <p className="mt-2 text-xs text-slate-400">
                Input and output combined
              </p>
            </div>
          </section>

          <section id="workloads" className="space-y-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold">Your workloads</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Configure each application or AI task separately.
                </p>
              </div>

              <button
                onClick={addWorkload}
                className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                + Add workload
              </button>
            </div>

            {workloads.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <h3 className="font-semibold">No workloads added yet</h3>
                <p className="mt-2 text-sm text-slate-500">
                  Add your first workload to get started.
                </p>
                <button
                  onClick={addWorkload}
                  className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white"
                >
                  Add your first workload
                </button>
              </div>
            )}

            {workloads.map((workload, index) => (
              <article
                key={workload.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
              >
                <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 font-bold text-indigo-700">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="font-bold">
                        Workload {index + 1}
                      </h3>
                      <p className="text-xs text-slate-400">
                        Configure your model usage
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => removeWorkload(workload.id)}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-50"
                    aria-label={`Remove workload ${index + 1}`}
                  >
                    Remove
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      Workload name
                    </label>
                    <input
                      className={inputClass}
                      value={workload.name}
                      onChange={(e) =>
                        updateWorkload(workload.id, {
                          name: e.target.value,
                        })
                      }
                      placeholder="e.g. Customer support chatbot"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Current provider
                    </label>
                    <select
                      className={inputClass}
                      value={workload.provider}
                      onChange={(e) =>
                        updateWorkload(workload.id, {
                          provider: e.target.value as Workload["provider"],
                          model: "",
                        })
                      }
                    >
                      {PROVIDERS.map((provider) => (
                        <option key={provider} value={provider}>
                          {provider}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Current model
                    </label>
                    <input
                      className={inputClass}
                      value={workload.model}
                      onChange={(e) =>
                        updateWorkload(workload.id, {
                          model: e.target.value,
                        })
                      }
                      placeholder="e.g. gpt-4.1-mini"
                    />
                    <p className="mt-1 text-xs text-slate-400">
                      Enter the exact model name you currently use.
                    </p>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Requests per month
                    </label>
                    <input
                      type="number"
                      min="0"
                      className={inputClass}
                      value={workload.requestsPerMonth}
                      onChange={(e) =>
                        updateWorkload(workload.id, {
                          requestsPerMonth: Math.max(
                            0,
                            Number(e.target.value)
                          ),
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Average input tokens per request
                    </label>
                    <input
                      type="number"
                      min="0"
                      className={inputClass}
                      value={workload.inputTokens}
                      onChange={(e) =>
                        updateWorkload(workload.id, {
                          inputTokens: Math.max(
                            0,
                            Number(e.target.value)
                          ),
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Average output tokens per request
                    </label>
                    <input
                      type="number"
                      min="0"
                      className={inputClass}
                      value={workload.outputTokens}
                      onChange={(e) =>
                        updateWorkload(workload.id, {
                          outputTokens: Math.max(
                            0,
                            Number(e.target.value)
                          ),
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Task type
                    </label>
                    <select
                      className={inputClass}
                      value={workload.taskType}
                      onChange={(e) =>
                        updateWorkload(workload.id, {
                          taskType: e.target.value as Workload["taskType"],
                        })
                      }
                    >
                      {TASK_TYPES.map((task) => (
                        <option key={task} value={task}>
                          {task}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Quality requirement
                    </label>
                    <select
                      className={inputClass}
                      value={workload.qualityRequirement}
                      onChange={(e) =>
                        updateWorkload(workload.id, {
                          qualityRequirement: e.target.value as Workload["qualityRequirement"],
                        })
                      }
                    >
                      {QUALITY_REQUIREMENTS.map((quality) => (
                        <option key={quality} value={quality}>
                          {quality}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Repeated input prefix (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      className={inputClass}
                      value={workload.repeatedPrefixPercent}
                      onChange={(e) =>
                        updateWorkload(workload.id, {
                          repeatedPrefixPercent: Math.min(
                            100,
                            Math.max(0, Number(e.target.value))
                          ),
                        })
                      }
                    />
                    <p className="mt-1 text-xs text-slate-400">
                      Percentage of input tokens that repeat across requests.
                    </p>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Requests eligible for batch pricing (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      className={inputClass}
                      value={workload.batchEligiblePercent}
                      onChange={(e) =>
                        updateWorkload(workload.id, {
                          batchEligiblePercent: Math.min(
                            100,
                            Math.max(0, Number(e.target.value))
                          ),
                        })
                      }
                    />
                    <p className="mt-1 text-xs text-slate-400">
                      Percentage of requests that can wait up to 24 hours.
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </section>

          <section className="flex flex-col justify-between gap-4 rounded-2xl bg-indigo-600 p-6 text-white sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold">
                Workload configuration saved
              </h2>
              <p className="mt-1 text-sm text-indigo-100">
                Your workloads are stored in this browser automatically.
              </p>
            </div>
            <span className="rounded-xl bg-white/15 px-4 py-3 text-sm font-semibold">
              {workloads.length} workload(s)
            </span>
          </section>

          <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400">
            TokenWise · LLM Cost Optimizer
          </footer>
        </div>
      </main>
    </div>
  );
}
