"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  BarChart3,
  Bot,
  CalendarClock,
  Database,
  Hand,
  Info,
  MailCheck,
  MessageSquareText,
  RefreshCw,
  UserCheck,
} from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/MotionPrimitives";
import {
  AutomationGears3D,
  TeraNovaRobot3D,
  type RobotInteractionMode,
} from "@/components/three/SceneWrappers";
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

const robotModeOptions: {
  id: RobotInteractionMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "Idle", label: "Attentive Idle", icon: UserCheck },
  { id: "Wave_One_Hand", label: "Welcome Wave", icon: Hand },
];

export function AiAutomationSection() {
  const [activeId, setActiveId] = useState(automationWorkflowNodes[0].id);
  const [robotMode, setRobotMode] = useState<RobotInteractionMode>("Idle");
  const [interactionPulse, setInteractionPulse] = useState(0);
  const reducedMotion = useReducedMotion();

  const activeNode =
    automationWorkflowNodes.find((n) => n.id === activeId) ??
    automationWorkflowNodes[0];

  const handleSelectNode = (nodeId: string) => {
    setActiveId(nodeId);
    // Contextual welcoming wave when inspecting stages
    setRobotMode("Wave_One_Hand");
    setInteractionPulse((c) => c + 1);
  };

  return (
    <section
      id="ai-automation"
      className="relative overflow-x-clip border-t border-[#D4AF37]/20 bg-[#05070D] py-20 sm:py-28 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_50%,#000_35%,transparent_100%)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 h-[440px] w-[min(760px,100vw)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.12),rgba(135,88,245,0.1)_48%,transparent_72%)] blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal>
            <SectionHeading
              eyebrow="AI & Business Automation"
              title={
                <>
                  Connected Systems That Turn{" "}
                  <span className="text-gradient-signature">
                    Enquiries Into Orchestrated Workflows.
                  </span>
                </>
              }
              description="Interact with our grounded 3D AI companion and explore an end-to-end automation architecture connecting website enquiries, CRM pipelines, AI-assisted analysis, scheduling, follow-ups and executive dashboards."
            />
          </Reveal>

          <div className="inline-flex items-start gap-2 rounded-xl border border-[#D4AF37]/30 bg-[#081326]/85 px-4 py-2.5 text-xs text-[#D8DEE8]/85">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD36A]" />
            <span>
              <strong className="font-medium text-[#F5F7FF]">
                Demonstration Workflow:
              </strong>{" "}
              Interactive architectural illustration. Live client integrations
              are individually scoped and connected to your chosen tools.
            </span>
          </div>
        </div>

        {/* Rigged 3D TeraNova Robot Companion + 7-Stage Pipeline */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Interactive Grounded 3D Robot Companion Stage */}
          <div className="lg:col-span-5">
            <div className="gold-hero-panel relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF37]/20 pb-3.5">
                <span className="font-mono text-[10px] tracking-[0.22em] text-[#FFD36A] uppercase">
                  Rigged 3D AI Companion // Drag to Orbit
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#00D9FF]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00D9FF] shadow-[0_0_8px_#00D9FF]" />
                  Grounded 24-Joint Rig
                </span>
              </div>

              <div className="relative my-2 h-[300px] w-full sm:h-[390px] lg:h-[440px]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(255,211,106,0.22)_0%,rgba(0,217,255,0.14)_46%,transparent_75%)] blur-2xl"
                />
                <TeraNovaRobot3D
                  mode={robotMode}
                  interactionPulse={interactionPulse}
                />
              </div>

              {/* Verified Grounded Stance / Welcome Gesture Controls */}
              <div className="border-t border-[#D4AF37]/20 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-[#D8DEE8]/75 uppercase">
                    Companion Stance
                  </span>
                  <div
                    role="group"
                    aria-label="3D Robot interaction mode"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/30 bg-[#05070D]/80 p-1"
                  >
                    {robotModeOptions.map((opt) => {
                      const Icon = opt.icon;
                      const active = robotMode === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setRobotMode(opt.id);
                            setInteractionPulse((c) => c + 1);
                          }}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all",
                            active
                              ? "btn-teranova-gradient text-[#F5F7FF]"
                              : "text-[#D8DEE8]/80 hover:text-[#FFD36A]"
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: 7-Stage Pipeline + Selected Stage Telemetry */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            <div className="gold-glass-card relative overflow-hidden rounded-3xl p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between border-b border-[#D4AF37]/20 pb-3">
                <span className="font-mono text-[10px] tracking-[0.22em] text-[#F5D58A] uppercase">
                  Illustrative System Topology • Select Any Node
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#D8DEE8]/80">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FFD36A]" />
                  7 Connected Stages
                </span>
              </div>

              <div className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {automationWorkflowNodes.map((node, idx) => {
                  const Icon = nodeIconMap[node.id] ?? Bot;
                  const selected = node.id === activeNode.id;

                  return (
                    <button
                      key={node.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleSelectNode(node.id)}
                      className={cn(
                        "group relative flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all duration-200",
                        idx === 6 && "sm:col-span-2 lg:col-span-3",
                        selected
                          ? "border-[#FFD36A]/75 bg-gradient-to-br from-[#D4AF37]/22 via-[#8758F5]/16 to-[#081326] shadow-[0_0_28px_-10px_rgba(255,211,106,0.55)]"
                          : "border-[#D4AF37]/22 bg-[#05070D]/75 hover:border-[#FFD36A]/50"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div className="gold-icon-tile inline-flex h-8 w-8 items-center justify-center rounded-xl text-[#FFD36A]">
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="font-mono text-[10px] tracking-[0.16em] text-[#D8DEE8]/75">
                          {node.step} / {node.category}
                        </span>
                      </div>

                      <div className="mt-3">
                        <div className="font-display text-sm font-semibold text-[#F5F7FF]">
                          {node.title}
                        </div>
                        <div className="mt-0.5 text-xs text-[#D8DEE8]/75">
                          {node.subtitle}
                        </div>
                      </div>

                      <div className="mt-3 h-0.5 w-full overflow-hidden rounded-full bg-[#F5F7FF]/10">
                        {!reducedMotion && (
                          <motion.div
                            className="h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-[#FFD36A] to-[#00D9FF]"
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

            {/* Selected Node Telemetry Inspector + Synchronized Mechanical Gear Drive */}
            <div className="gold-glass-card flex flex-col justify-between rounded-3xl p-5 sm:p-6">
              <div className="grid items-center gap-4 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/12 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-[#FFD36A] uppercase">
                      Stage {activeNode.step} • {activeNode.category}
                    </span>
                    <span className="text-xs font-medium text-[#00D9FF]">
                      {activeNode.subtitle}
                    </span>
                  </div>

                  <h3 className="mt-3.5 font-display text-xl font-semibold text-[#F5F7FF] sm:text-2xl">
                    {activeNode.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-[#D8DEE8]/84">
                    {activeNode.description}
                  </p>
                </div>

                {/* Meshed Solid 3D Extruded Mechanical Gears & Processor Core */}
                <div className="relative h-[165px] w-full overflow-hidden rounded-2xl border border-[#D4AF37]/25 bg-[#05070D]/75 lg:col-span-5">
                  <span className="pointer-events-none absolute top-2 left-3 z-10 font-mono text-[9px] tracking-[0.18em] text-[#FFD36A]/85 uppercase">
                    Synchronized Drive Ratio
                  </span>
                  <AutomationGears3D pulseKey={interactionPulse} />
                </div>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-3">
                {activeNode.outputs.map((out) => (
                  <div
                    key={out}
                    className="flex items-center gap-2 rounded-xl border border-[#D4AF37]/20 bg-[#05070D]/75 px-3 py-2 font-mono text-[11px] text-[#F5F7FF]/90"
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#00D9FF]" />
                    <span className="truncate">{out}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
