
"use client";
import LeadCapture from "./lead-capture";
import { useEffect, useState } from "react";
import {
  createWorkload,
  PROVIDERS,
  TASK_TYPES,
  QUALITY_REQUIREMENTS,
  type Workload,
} from "@/lib/workload";
import { optimiseWorkload } from "@/lib/workload-optimizer";
import { getModelsByProvider } from "@/lib/model";

const STORAGE_KEY = "tokenwise-workloads-v1";

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

const labelClass = "block text-sm font-medium text-slate-700";

export default function Home() {
  const [workloads, setWorkloads] = useState<Workload[]>([]);
  const [shareUrl, setShareUrl] = useState("");
const [shareLoading, setShareLoading] = useState(false);
const [shareError, setShareError] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [intakeDescription, setIntakeDescription] = useState("");
const [intakeLoading, setIntakeLoading] = useState(false);
const [intakeError, setIntakeError] = useState("");
const [intakeAssumptions, setIntakeAssumptions] = useState<string[]>([]);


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

const handleShareReport = async () => {
  setShareLoading(true);
  setShareError("");
  setShareUrl("");

  try {
    const response = await fetch("/api/reports", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        reportData: {
          generatedAt: new Date().toISOString(),
          workloads: optimizationResults.map(({ workload, result, error }) => ({
            name: workload.name,
            provider: workload.provider,
            model: workload.model,
            requestsPerMonth: workload.requestsPerMonth,
            inputTokens: workload.inputTokens,
            outputTokens: workload.outputTokens,
            currentMonthly: result?.currentMonthly ?? null,
            optimisedMonthly: result?.optimisedMonthly ?? null,
            recommendedModelId: result?.recommendedModelId ?? null,
            error,
          })),
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to create report.");
    }

    setShareUrl(data.reportUrl);
  } catch (error) {
    setShareError(
      error instanceof Error
        ? error.message
        : "Unable to create shareable report."
    );
  } finally {
    setShareLoading(false);
  }
};


const handleAiIntake = async () => {
  if (!intakeDescription.trim()) {
    setIntakeError("Please describe your AI workload first.");
    return;
  }

  setIntakeLoading(true);
  setIntakeError("");
  setIntakeAssumptions([]);

  try {
    const response = await fetch("/api/intake", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        description: intakeDescription,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to process description.");
    }

    const generated = data.workload;

    const newWorkload: Workload = {
      ...createWorkload(),
      name: generated.name,
      requestsPerMonth: generated.requestsPerMonth,
      inputTokens: generated.inputTokens,
      outputTokens: generated.outputTokens,
      taskType: generated.taskType,
      qualityRequirement: generated.qualityRequirement,
      repeatedPrefixPercent: generated.repeatedPrefixPercent,
      batchEligiblePercent: generated.batchEligiblePercent,
    };

    setWorkloads((previous) => [...previous, newWorkload]);
    setIntakeAssumptions(generated.assumptions);
    setIntakeDescription("");
  } catch (error) {
    setIntakeError(
      error instanceof Error
        ? error.message
        : "Something went wrong. Please try again."
    );
  } finally {
    setIntakeLoading(false);
  }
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

  // Calculate optimization results for each workload.
  const optimizationResults = workloads.map((workload) => {
    try {
      return {
        workload,
        result: optimiseWorkload(workload),
        error: null,
      };
    } catch (error) {
      return {
        workload,
        result: null,
        error:
          error instanceof Error
            ? error.message
            : "Unable to calculate optimization.",
      };
    }
  });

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
          <a href="#results" className="block rounded-xl px-4 py-3 text-slate-500 hover:bg-slate-50">
            ◈ Optimization results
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
          <div className="mt-8 rounded-2xl border border-indigo-100 bg-indigo-50 p-6">
  <h3 className="text-lg font-semibold text-slate-900">
    Share your optimization report
  </h3>

  <p className="mt-2 text-sm text-slate-600">
    Generate a unique link to share your workload optimization results.
  </p>

  <button
    type="button"
    onClick={handleShareReport}
    disabled={shareLoading || optimizationResults.length === 0}
    className="mt-4 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
  >
    {shareLoading ? "Generating link..." : "Generate shareable report"}
  </button>

  {shareUrl && (
    <div className="mt-4 rounded-lg bg-white p-4">
      <p className="text-sm font-medium text-slate-700">
        Your report link:
      </p>

      <a
        href={shareUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 block break-all text-sm text-indigo-600 underline"
      >
        {shareUrl}
      </a>

      <button
        type="button"
        onClick={() => navigator.clipboard.writeText(shareUrl)}
        className="mt-3 rounded-lg border border-indigo-200 px-4 py-2 text-sm font-medium text-indigo-700"
      >
        Copy link
      </button>
    </div>
  )}

  {shareError && (
    <p role="alert" className="mt-3 text-sm text-red-600">
      {shareError}
    </p>
  )}
</div>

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
          <LeadCapture />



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
                    <select
                      className={inputClass}
                      value={workload.model}
                      onChange={(e) =>
                        updateWorkload(workload.id, {
                          model: e.target.value,
                        })
                      }
                    >
                      <option value="">Select a model</option>
                      {getModelsByProvider(workload.provider).map((entry) => (
                        <option
                          key={entry.model.id}
                          value={entry.model.id}
                        >
                          {entry.name}
                        </option>
                      ))}
                    </select>
                    <p className="mt-1 text-xs text-slate-400">
                      Choose a model from the selected provider.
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
                          requestsPerMonth: Math.max(0, Number(e.target.value)),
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
                          inputTokens: Math.max(0, Number(e.target.value)),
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
                          outputTokens: Math.max(0, Number(e.target.value)),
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

<section className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm sm:p-8">
  <div className="mb-5">
    <h2 className="text-xl font-bold text-slate-900">
      AI Workload Intake
    </h2>
    <p className="mt-1 text-sm text-slate-500">
      Describe your AI application in plain English and let AI convert it into structured workload details.
    </p>
  </div>

  <textarea
    className={`${inputClass} min-h-32`}
    value={intakeDescription}
    onChange={(e) => setIntakeDescription(e.target.value)}
    placeholder="Example: I need a customer support chatbot handling 50,000 requests per month, with 2,000 input tokens and 500 output tokens per request. Good quality is sufficient."
  />

  <button
    onClick={handleAiIntake}
    disabled={intakeLoading}
    className="mt-4 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
  >
    {intakeLoading ? "Analysing workload..." : "Generate workload with AI"}
  </button>

  {intakeError && (
    <p className="mt-3 text-sm text-red-600">{intakeError}</p>
  )}

  {intakeAssumptions.length > 0 && (
    <div className="mt-5 rounded-xl bg-indigo-50 p-4">
      <h3 className="font-semibold text-indigo-900">
        AI assumptions
      </h3>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-indigo-800">
        {intakeAssumptions.map((assumption, index) => (
          <li key={index}>{assumption}</li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-indigo-700">
        Review the generated workload below and select your provider and model.
      </p>
    </div>
  )}
</section>



          {/* Optimization results */}
          <section id="results" className="space-y-5">
            <div>
              <h2 className="text-xl font-bold">Optimization results</h2>
              <p className="mt-1 text-sm text-slate-500">
                Estimated monthly costs based on your workload configuration.
              </p>
            </div>

            {optimizationResults.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                Add a workload to see optimization results.
              </div>
            )}

            {optimizationResults.map(({ workload, result, error }) => (
              <article
                key={workload.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h3 className="font-bold">{workload.name}</h3>

                {error || !result ? (
                  <p className="mt-3 text-sm text-amber-600">
                    {error ?? "Unable to calculate optimization."}
                  </p>
                ) : (
                  <>

<div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
  <h3 className="font-bold text-slate-900">
    Monthly cost comparison
  </h3>
  <p className="mt-1 text-sm text-slate-500">
    Current and optimized estimated costs for this workload.
  </p>

  <div className="mt-5 space-y-5">
    <div>
      <div className="mb-2 flex justify-between text-sm">
        <span className="text-slate-600">Current cost</span>
        <span className="font-semibold">
          ${result.currentMonthly.toFixed(2)}
        </span>
      </div>
      <div className="h-4 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-slate-500"
          style={{
            width: `${
              result.currentMonthly > 0
                ? 100
                : 0
            }%`,
          }}
        />
      </div>
    </div>

    <div>
      <div className="mb-2 flex justify-between text-sm">
        <span className="text-indigo-700">Optimized cost</span>
        <span className="font-semibold text-indigo-700">
          ${result.optimisedMonthly.toFixed(2)}
        </span>
      </div>
      <div className="h-4 overflow-hidden rounded-full bg-indigo-100">
        <div
          className="h-full rounded-full bg-indigo-600"
          style={{
            width: `${
              result.currentMonthly > 0
                ? Math.min(
                    100,
                    (result.optimisedMonthly /
                      result.currentMonthly) *
                      100
                  )
                : 0
            }%`,
          }}
        />
      </div>
    </div>
  </div>
</div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                      <div className="rounded-xl bg-emerald-50 p-4">
  <p className="text-sm text-emerald-600">
    Estimated annual savings
  </p>
  <p className="mt-2 text-2xl font-bold text-emerald-700">
    $
    {(
      Math.max(
        0,
        result.currentMonthly - result.optimisedMonthly
      ) * 12
    ).toFixed(2)}
  </p>
</div>
                      <div className="rounded-xl bg-slate-50 p-4">
                        <p className="text-sm text-slate-500">
                          Current monthly cost
                        </p>
                        <p className="mt-2 text-2xl font-bold">
                          ${result.currentMonthly.toFixed(2)}
                        </p>
                      </div>

                      <div className="rounded-xl bg-indigo-50 p-4">
                        <p className="text-sm text-indigo-600">
                          Optimized monthly cost
                        </p>
                        <p className="mt-2 text-2xl font-bold text-indigo-700">
                          ${result.optimisedMonthly.toFixed(2)}
                        </p>
                      </div>

                      <div className="rounded-xl bg-green-50 p-4">
                        <p className="text-sm text-green-600">
                          Estimated monthly savings
                        </p>
                        <p className="mt-2 text-2xl font-bold text-green-700">
                          ${Math.max(
                            0,
                            result.currentMonthly - result.optimisedMonthly
                          ).toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
  <div className="rounded-xl border border-slate-200 p-4">
    <p className="text-sm text-slate-500">Current model</p>
    <p className="mt-2 font-semibold">
      {workload.model || "Not selected"}
    </p>
    <p className="mt-1 text-lg font-bold">
      ${result.currentMonthly.toFixed(2)}/month
    </p>
  </div>

  <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">
    <p className="text-sm text-indigo-600">Recommended model</p>
    <p className="mt-2 font-semibold text-indigo-900">
      {result.recommendedModelId}
    </p>
    <p className="mt-1 text-lg font-bold text-indigo-700">
      ${result.optimisedMonthly.toFixed(2)}/month
    </p>
  </div>
</div>

                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <p className="text-sm text-slate-500">
                        Recommended model
                      </p>
                      <p className="mt-1 font-semibold">
                        {result.recommendedModelId}
                      </p>
                    </div>
                  </>
                )}
              </article>
            ))}

            <p className="text-xs leading-5 text-slate-400">
              Estimates are based on the configured model catalogue and
              optimization assumptions. They are illustrative and are not
              guaranteed provider billing amounts or savings.
            </p>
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
