"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  BarChart3,
  Bot,
  CalendarClock,
  Database,
  Info,
  MailCheck,
  MessageSquareText,
  RefreshCw,
} from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/MotionPrimitives";
import { automationWorkflowNodes } from "@/data/site-content";
import { cn } from "@/lib/utils";

const nodeIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  enquiry: MessageSquareText,
  crm: Database,
  "ai-analysis": Bot,
  communication: MailCheck,
  appointments: CalendarClock,
  followup: RefreshCw,
  dashboard: BarChart3,
};

export function AiAutomationSection() {
  const [activeId, setActiveId] = useState(automationWorkflowNodes[0].id);
  const reducedMotion = useReducedMotion();

  const activeNode =
    automationWorkflowNodes.find((n) => n.id === activeId) ??
    automationWorkflowNodes[0];

  return (
    <section
      id="ai-automation"
      className="relative overflow-hidden border-t border-[#F5F7FF]/8 bg-[#05070D] py-24 sm:py-28 lg:py-32"
    >
      {/* Subtle neural circuit grid */}
      <div
        aria-hidden="true"
        className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_50%,#000_35%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(121,87,255,0.14),rgba(0,217,255,0.06)_50%,transparent_72%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal>
            <SectionHeading
              eyebrow="AI & Business Automation"
              title={
                <>
                  Connected Systems That Turn{" "}
                  <span className="text-gradient-brand">
                    Enquiries Into Orchestrated Workflows.
                  </span>
                </>
              }
              description="Explore an example end-to-end automation architecture connecting website enquiries, CRM pipelines, AI-assisted analysis, scheduling, follow-ups and executive dashboards."
            />
          </Reveal>

          <div className="inline-flex items-start gap-2 rounded-xl border border-[#7957FF]/30 bg-[#0B1224]/85 px-4 py-2.5 text-xs text-[#A4AEC4]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#7957FF]" />
            <span>
              <strong className="font-medium text-[#F5F7FF]">
                Demonstration Workflow:
              </strong>{" "}
              Interactive architectural illustration. Live client integrations
              are individually scoped and connected to your chosen tools.
            </span>
          </div>
        </div>

        {/* Connected Pipeline Visualization */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Interactive Node Graph */}
          <div className="lg:col-span-8">
            <div className="glass-panel-elevated relative overflow-hidden rounded-3xl p-5 sm:p-7">
              <div className="mb-5 flex items-center justify-between border-b border-[#F5F7FF]/10 pb-3.5">
                <span className="font-mono text-[10px] tracking-[0.22em] text-[#00D9FF] uppercase">
                  Illustrative System Topology • Select Any Node
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#A4AEC4]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00D9FF]" />
                  7 Connected Stages
                </span>
              </div>

              <div className="relative grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {automationWorkflowNodes.map((node, idx) => {
                  const Icon = nodeIconMap[node.id] ?? Bot;
                  const selected = node.id === activeNode.id;

                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setActiveId(node.id)}
                      className={cn(
                        "group relative flex flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-200",
                        idx === 6 && "sm:col-span-2 lg:col-span-3",
                        selected
                          ? "border-[#00D9FF]/60 bg-gradient-to-br from-[#3478F6]/22 via-[#7957FF]/16 to-[#080E1E] shadow-[0_0_32px_-12px_rgba(0,217,255,0.65)]"
                          : "border-[#F5F7FF]/10 bg-[#05070D]/75 hover:border-[#F5F7FF]/25"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#F5F7FF]/12 bg-[#0B1224] text-[#00D9FF]">
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="font-mono text-[10px] tracking-[0.18em] text-[#A4AEC4]">
                          {node.step} / {node.category}
                        </span>
                      </div>

                      <div className="mt-3.5">
                        <div className="font-display text-sm font-semibold text-[#F5F7FF]">
                          {node.title}
                        </div>
                        <div className="mt-0.5 text-xs text-[#A4AEC4]">
                          {node.subtitle}
                        </div>
                      </div>

                      {/* Subtle animated signal pulse bar */}
                      <div className="mt-3.5 h-0.5 w-full overflow-hidden rounded-full bg-[#F5F7FF]/8">
                        {!reducedMotion && (
                          <motion.div
                            className="h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-[#00D9FF] to-[#7957FF]"
                            animate={{ x: ["-100%", "340%"] }}
                            transition={{
                              duration: 2.8,
                              repeat: Infinity,
                              ease: "linear",
                              delay: idx * 0.28,
                            }}
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Node Telemetry Inspector */}
          <div className="lg:col-span-4">
            <div className="glass-panel flex h-full flex-col justify-between rounded-3xl p-6 sm:p-7">
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-[#00D9FF]/30 bg-[#00D9FF]/10 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-[#00D9FF] uppercase">
                    Stage {activeNode.step} • {activeNode.category}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-2xl font-semibold text-[#F5F7FF]">
                  {activeNode.title}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#7957FF]">
                  {activeNode.subtitle}
                </p>

                <p className="mt-4 text-sm leading-relaxed text-[#A4AEC4]">
                  {activeNode.description}
                </p>

                <div className="mt-6">
                  <div className="font-mono text-[10px] tracking-[0.2em] text-[#A4AEC4] uppercase">
                    Structured Stage Outputs
                  </div>
                  <div className="mt-3 space-y-2">
                    {activeNode.outputs.map((out) => (
                      <div
                        key={out}
                        className="flex items-center gap-2.5 rounded-xl border border-[#F5F7FF]/10 bg-[#05070D]/70 px-3.5 py-2.5 font-mono text-xs text-[#F5F7FF]/90"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-[#00D9FF]" />
                        {out}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8 rounded-2xl border border-[#F5F7FF]/10 bg-[#05070D]/70 p-4 text-xs leading-relaxed text-[#A4AEC4]">
                Every automation workflow is engineered with explicit validation,
                error logging and human-in-the-loop controls rather than opaque
                black-box scripts.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
