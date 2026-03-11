"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";

// ─── DATA ──────────────────────────────────────────────────────────────────────

const DIMENSIONS = [
  {
    id: "business_impact",
    name: "Business Impact",
    weight: 0.30,
    weightLabel: "30%",
    strategic: "Does this move metrics leadership already tracks?",
    protects: "Building something no one asked for or will defend.",
    rationale: "If impact is unclear or unacknowledged, nothing else matters.",
    questions: [
      {
        id: "bi_1",
        text: "Which P&L, risk, or customer metrics does this impact?",
        anchors: [
          { score: 4, label: "Validated", desc: "Specific named metrics are identified (e.g., handle time, NPS, fraud loss rate), with baseline values and target deltas already documented. The use case maps directly to a line on the P&L or a board-level KPI." },
          { score: 3, label: "Defined", desc: "The general metric category is agreed upon (e.g., cost reduction, revenue protection) but baselines are estimated and targets have not been formally set." },
          { score: 2, label: "Emerging", desc: "Stakeholders believe there is an impact but cannot yet name the metric or quantify the current state. The value story is directional only." },
          { score: 1, label: "Not Established", desc: "No agreement exists on which metrics this affects. The value case is framed in technical terms, not business outcomes." },
        ],
      },
      {
        id: "bi_2",
        text: "Is the pain acknowledged at the C-suite or business-unit leader level, or only within specific teams?",
        anchors: [
          { score: 4, label: "Validated", desc: "A named executive sponsor has publicly acknowledged this as a priority—in a business review, budget conversation, or strategic planning cycle. There is organizational will, not just team-level frustration." },
          { score: 3, label: "Defined", desc: "A senior business-unit leader is aware and supportive, but C-suite visibility is indirect or inferred. Sponsorship exists but hasn't been formally activated." },
          { score: 2, label: "Emerging", desc: "The pain is well-understood at the operational or functional level, but leadership awareness is limited. Escalation path is unclear." },
          { score: 1, label: "Not Established", desc: "The pain is felt by frontline or technical teams only. There is no leadership-level recognition and no clear path to gaining it." },
        ],
      },
      {
        id: "bi_3",
        text: "Can we articulate the value in business terms versus technical outputs?",
        anchors: [
          { score: 4, label: "Validated", desc: "A business value statement exists and has been stress-tested with a finance or executive stakeholder—framed as cost avoided, revenue protected, or cycle time reduced with a defensible methodology." },
          { score: 3, label: "Defined", desc: "A business case narrative exists but has not been validated externally. The team can articulate the story but hasn't faced scrutiny from finance or leadership." },
          { score: 2, label: "Emerging", desc: "Value is described in operational or technical terms (e.g., accuracy improvement, API calls reduced) without translation to financial or customer impact." },
          { score: 1, label: "Not Established", desc: "No business value articulation exists. The use case is justified primarily on technical merit or innovation interest." },
        ],
      },
      {
        id: "bi_4",
        text: "Who is the executive owner accountable for outcomes?",
        anchors: [
          { score: 4, label: "Validated", desc: "A named executive owner is identified, has accepted accountability for outcomes, and is actively engaged in governance or steering. Their success metrics align with the use case's intended outcomes." },
          { score: 3, label: "Defined", desc: "An executive champion exists and is supportive, but formal accountability has not been established. They are aware but not yet governing." },
          { score: 2, label: "Emerging", desc: "Ownership is distributed or contested across functions. No single executive has accepted responsibility for the outcome." },
          { score: 1, label: "Not Established", desc: "No executive ownership exists. The use case is driven entirely from below, with no senior accountability structure." },
        ],
      },
      {
        id: "bi_5",
        text: "If this use case disappeared tomorrow, who would notice—and why?",
        anchors: [
          { score: 4, label: "Validated", desc: "Multiple named stakeholders would escalate immediately. The use case is tied to an active business commitment, a regulatory obligation, or a customer-facing service level. Its absence would have measurable consequences." },
          { score: 3, label: "Defined", desc: "A specific team or leader would notice and raise concern, but the organizational impact would be contained and manageable in the short term." },
          { score: 2, label: "Emerging", desc: "It would be noticed eventually, but no one would escalate with urgency. The use case is valued but not depended upon." },
          { score: 1, label: "Not Established", desc: "It is unlikely anyone would notice beyond the project team. The use case operates at the margins of business priority." },
        ],
      },
    ],
  },
  {
    id: "speed_to_value",
    name: "Speed to Value",
    weight: 0.25,
    weightLabel: "25%",
    strategic: "Can we demonstrate results fast enough to sustain sponsorship?",
    protects: "Losing funding or attention before proving value.",
    rationale: "Demonstrates progress. Protects funding. Builds executive confidence.",
    questions: [
      {
        id: "sv_1",
        text: "What specific result would convince skeptics that this is working?",
        anchors: [
          { score: 4, label: "Validated", desc: "A defined proof point exists—specific, measurable, and agreed upon by both the project team and a skeptical stakeholder. The bar for 'this worked' is written down and wouldn't move under political pressure." },
          { score: 3, label: "Defined", desc: "The team has a strong hypothesis about what success looks like but hasn't pressure-tested it with a skeptic. The proof point is internally credible but externally unvalidated." },
          { score: 2, label: "Emerging", desc: "Success is described in qualitative or activity-based terms (e.g., 'users are engaged,' 'the model is running'). There is no agreed threshold that would change an executive's mind." },
          { score: 1, label: "Not Established", desc: "No definition of success exists beyond completion of the build. The question of what would convince a skeptic has not been asked." },
        ],
      },
      {
        id: "sv_2",
        text: "How quickly can we measure and demonstrate progress?",
        anchors: [
          { score: 4, label: "Validated", desc: "A leading indicator is identified that can be measured within 30 days of deployment—before full outcome data is available. Progress is visible early and continuously, not only at the end." },
          { score: 3, label: "Defined", desc: "Outcome measurement is feasible within 60–90 days, but leading indicators are not yet defined. Progress will be reported retrospectively rather than in real time." },
          { score: 2, label: "Emerging", desc: "Measurement requires upstream data work, tooling, or instrumentation that doesn't yet exist. The timeline to first meaningful signal is unknown." },
          { score: 1, label: "Not Established", desc: "No measurement plan exists. Success will be assessed subjectively, or only after a long deployment cycle with no interim checkpoints." },
        ],
      },
      {
        id: "sv_3",
        text: "Are the success criteria defined upfront, or left vague 'until we see results'?",
        anchors: [
          { score: 4, label: "Validated", desc: "Success criteria are documented, quantified, and agreed upon by business and technical stakeholders before work begins. They are immune to post-hoc redefinition." },
          { score: 3, label: "Defined", desc: "Criteria exist in draft form and are broadly understood, but have not been formally signed off. There is some risk of scope or expectation drift." },
          { score: 2, label: "Emerging", desc: "Criteria are loosely defined and likely to shift as results emerge. Stakeholders have implicitly deferred the definition of success." },
          { score: 1, label: "Not Established", desc: "No criteria exist. The use case will be evaluated on feel, anecdote, or whoever has the loudest voice when results come in." },
        ],
      },
      {
        id: "sv_4",
        text: "What dependencies could delay deployment beyond 60–90 days?",
        anchors: [
          { score: 4, label: "Validated", desc: "All material dependencies are identified, owners are named, and none have a resolution timeline that exceeds the deployment window. Risk is known and actively managed." },
          { score: 3, label: "Defined", desc: "Most dependencies are identified, but one or two remain open or are owned by teams not yet formally engaged. Delay risk exists but is manageable with proactive coordination." },
          { score: 2, label: "Emerging", desc: "Key dependencies are partially identified. Several rely on teams, vendors, or approvals that have not yet been engaged. The critical path is not fully visible." },
          { score: 1, label: "Not Established", desc: "Dependencies are unknown or assumed away. The deployment timeline is based on technical effort alone, without accounting for organizational or integration friction." },
        ],
      },
      {
        id: "sv_5",
        text: "If this takes longer than expected, what political or budget risk emerges?",
        anchors: [
          { score: 4, label: "Validated", desc: "The use case has a committed budget and an executive sponsor who has socialized the timeline with leadership. A delay would trigger a conversation, not a cancellation." },
          { score: 3, label: "Defined", desc: "Budget is approved but the timeline is tied to a broader initiative or fiscal cycle that creates soft pressure. A material slip could affect funding continuity." },
          { score: 2, label: "Emerging", desc: "The use case is funded opportunistically or through discretionary budget. A delay would likely trigger a reprioritization conversation with real downside risk." },
          { score: 1, label: "Not Established", desc: "Funding is provisional or dependent on early results. Any delay creates significant risk of the use case being deprioritized or cancelled before value is demonstrated." },
        ],
      },
    ],
  },
  {
    id: "integration_simplicity",
    name: "Integration Simplicity",
    weight: 0.20,
    weightLabel: "20%",
    strategic: "Can we reach production without an infrastructure project?",
    protects: "Death by dependency. The most underestimated risk.",
    rationale: "Most commonly underestimated. The leading cause of delayed or failed deployments.",
    questions: [
      {
        id: "is_1",
        text: "How many systems must be integrated to deliver value?",
        anchors: [
          { score: 4, label: "Validated", desc: "Fewer than three systems are required, all are well-documented, and integration patterns for each already exist within the organization. No novel integration work is required." },
          { score: 3, label: "Defined", desc: "Three to five systems are involved. Integration patterns exist for most, but one or two require custom development or negotiation with system owners." },
          { score: 2, label: "Emerging", desc: "Five or more systems are required, or a smaller number that involve legacy infrastructure, undocumented APIs, or significant data transformation. Complexity is material." },
          { score: 1, label: "Not Established", desc: "The integration surface is large, poorly understood, or spans organizational boundaries with no established access or governance patterns. The integration itself is the primary risk." },
        ],
      },
      {
        id: "is_2",
        text: "Who owns each data source, and have they already committed?",
        anchors: [
          { score: 4, label: "Validated", desc: "Every data source has a named owner, each has been formally engaged, and access commitments are documented. No owner is a dependency risk." },
          { score: 3, label: "Defined", desc: "Most data owners are identified and supportive, but one or two have not yet formally committed. Engagement is in progress, not complete." },
          { score: 2, label: "Emerging", desc: "Data ownership is unclear for one or more critical sources, or owners are identified but have not been engaged. Commitment is assumed rather than secured." },
          { score: 1, label: "Not Established", desc: "Data ownership is contested, unknown, or sits with teams that have historically been resistant to sharing. Access is a political problem, not just a technical one." },
        ],
      },
      {
        id: "is_3",
        text: "Are APIs, access, and permissions available today?",
        anchors: [
          { score: 4, label: "Validated", desc: "All required APIs are documented, active, and accessible in a non-production environment today. Permissions have been requested and granted. Development can begin without waiting on access." },
          { score: 3, label: "Defined", desc: "Most APIs are available, but one or two require provisioning, documentation, or version alignment. Access can be resolved within the first sprint with proactive follow-up." },
          { score: 2, label: "Emerging", desc: "API availability is partially confirmed. Some systems lack APIs and will require file-based extraction, ETL work, or vendor engagement to enable access." },
          { score: 1, label: "Not Established", desc: "API availability is unknown or confirmed unavailable for one or more critical systems. Access requires a procurement, vendor, or compliance process with no clear timeline." },
        ],
      },
      {
        id: "is_4",
        text: "What governance or security approvals are required, and how long do they realistically take?",
        anchors: [
          { score: 4, label: "Validated", desc: "The governance and security requirements are fully mapped. Prior approvals for similar use cases set a precedent, and the realistic timeline is under 30 days. This will not be the rate-limiting step." },
          { score: 3, label: "Defined", desc: "Governance requirements are understood and a submission is either planned or in progress. The timeline is estimated at 30–60 days and is factored into the deployment plan." },
          { score: 2, label: "Emerging", desc: "Governance requirements are partially understood. The process is known but has not been initiated. Timeline estimates are based on assumption rather than direct engagement with the approving body." },
          { score: 1, label: "Not Established", desc: "Governance requirements are unknown, or the organization has no prior precedent for approving AI use cases at this scope. The approval timeline is open-ended and represents a material deployment risk." },
        ],
      },
      {
        id: "is_5",
        text: "If one dependency slips, does the entire use case stall?",
        anchors: [
          { score: 4, label: "Validated", desc: "The architecture is designed with parallel workstreams and fallback options. A single dependency slip would delay one component but would not halt progress on others. Resilience is built in." },
          { score: 3, label: "Defined", desc: "Most workstreams are independent, but one critical dependency could create a 2–4 week delay if it slips. The risk is known and contingency options exist." },
          { score: 2, label: "Emerging", desc: "The use case has a serial dependency structure where one slip cascades into the next. There is limited ability to work in parallel or resequence." },
          { score: 1, label: "Not Established", desc: "A single dependency failure would fully halt the use case. There are no fallback options, no parallel paths, and no contingency plan." },
        ],
      },
    ],
  },
  {
    id: "reusability",
    name: "Reusability",
    weight: 0.15,
    weightLabel: "15%",
    strategic: "Does this leave behind assets that accelerate the next deployment?",
    protects: "Point-solution thinking that never builds platform leverage.",
    rationale: "Portfolio leverage. Important for platform strategy but secondary to execution viability.",
    questions: [
      {
        id: "ru_1",
        text: "Which components could be reused elsewhere?",
        anchors: [
          { score: 4, label: "Validated", desc: "Specific reusable components are already identified—data pipelines, knowledge structures, agent templates, or orchestration patterns—with named teams or use cases that would benefit from reuse." },
          { score: 3, label: "Defined", desc: "The team believes components will be reusable but hasn't yet mapped them to specific downstream applications. Reuse potential is recognized but not operationalized." },
          { score: 2, label: "Emerging", desc: "Components are being built for this use case specifically. Reuse is possible in theory but would require meaningful rework for another context." },
          { score: 1, label: "Not Established", desc: "The use case is built as a point solution with no consideration of reuse. Architectural decisions actively limit portability." },
        ],
      },
      {
        id: "ru_2",
        text: "Would another team be able to leverage this work with minimal re-engineering?",
        anchors: [
          { score: 4, label: "Validated", desc: "A specific team has already expressed interest in adapting this work. The architecture was designed with that extension in mind, and the marginal effort to enable reuse is low." },
          { score: 3, label: "Defined", desc: "Reuse by another team is plausible with moderate adaptation. The architecture doesn't block it, but documentation and modularization work would be required first." },
          { score: 2, label: "Emerging", desc: "Reuse would require significant re-engineering. The original team's context is embedded in the design in ways that are difficult to extract." },
          { score: 1, label: "Not Established", desc: "No other team could meaningfully leverage this work without essentially rebuilding it. The solution is context-specific to the point of non-transferability." },
        ],
      },
      {
        id: "ru_3",
        text: "Are we designing modular components or solving this as a one-off?",
        anchors: [
          { score: 4, label: "Validated", desc: "Modularity is an explicit architectural requirement. Components are designed with defined interfaces, versioning, and documentation standards that anticipate reuse from the start." },
          { score: 3, label: "Defined", desc: "The team intends to modularize but hasn't yet established standards or interfaces. The intent is present; the discipline hasn't been applied yet." },
          { score: 2, label: "Emerging", desc: "Modularity is acknowledged as desirable but deprioritized in favor of speed. The current design is monolithic and would require refactoring to enable reuse." },
          { score: 1, label: "Not Established", desc: "This is being solved as a one-off with no design consideration for reuse, modularity, or future extension." },
        ],
      },
      {
        id: "ru_4",
        text: "How will learnings, templates, and patterns be captured and shared?",
        anchors: [
          { score: 4, label: "Validated", desc: "A knowledge capture process is defined—specific artifacts (runbooks, templates, decision logs) will be produced and stored in a shared system accessible to other teams. Ownership of this process is named." },
          { score: 3, label: "Defined", desc: "The team intends to document learnings but doesn't yet have a defined process or format. Capture will happen, but distribution is uncertain." },
          { score: 2, label: "Emerging", desc: "Documentation is expected to happen informally. There is no structured process, and learnings are likely to remain within the immediate project team." },
          { score: 1, label: "Not Established", desc: "No knowledge capture is planned. Institutional learning from this effort will be lost when the team moves on." },
        ],
      },
      {
        id: "ru_5",
        text: "If this is the only use case ever deployed, was the investment still justified?",
        anchors: [
          { score: 4, label: "Validated", desc: "The standalone ROI of this use case is defensible independent of any portfolio or platform benefit. It would be a justifiable investment even in isolation." },
          { score: 3, label: "Defined", desc: "The use case delivers meaningful value on its own, but the business case leans on portfolio potential to fully justify the investment. Standalone ROI is positive but not compelling." },
          { score: 2, label: "Emerging", desc: "The ROI story depends significantly on reuse and scale. As a standalone investment, it would struggle to clear the organization's capital allocation threshold." },
          { score: 1, label: "Not Established", desc: "The standalone ROI is weak or negative. The investment is only justifiable if it enables a broader portfolio—which is currently undefined or speculative." },
        ],
      },
    ],
  },
  {
    id: "ability_to_evolve",
    name: "Ability to Evolve",
    weight: 0.10,
    weightLabel: "10%",
    strategic: "Does initial deployment create strategic options or a dead end?",
    protects: "Shipping something that peaks at v1.",
    rationale: "Strategic optionality. Valuable but the furthest from immediate execution risk.",
    questions: [
      {
        id: "ae_1",
        text: "What is the next logical extension after initial deployment?",
        anchors: [
          { score: 4, label: "Validated", desc: "A specific v2 use case or capability extension is already defined—with a named owner, preliminary scope, and a logical connection to v1 outputs. The next step isn't speculative; it's planned." },
          { score: 3, label: "Defined", desc: "The team can articulate a plausible next step but hasn't formalized it. The extension is directionally clear but not yet scoped or owned." },
          { score: 2, label: "Emerging", desc: "The team hasn't thought systematically about what comes next. A follow-on use case is possible but undefined, with no clear logical connection to v1." },
          { score: 1, label: "Not Established", desc: "This is conceived as a complete and final deployment. There is no expectation of extension or evolution." },
        ],
      },
      {
        id: "ae_2",
        text: "Can this use case absorb additional data, automation, or orchestration over time?",
        anchors: [
          { score: 4, label: "Validated", desc: "The architecture explicitly supports incremental expansion—new data sources, additional agents, or orchestration layers can be added without redesigning the core. The design anticipates growth." },
          { score: 3, label: "Defined", desc: "Expansion is architecturally possible but would require moderate rework. The design doesn't block evolution, but it wasn't optimized for it either." },
          { score: 2, label: "Emerging", desc: "Meaningful expansion would require significant redesign. The current architecture handles the defined scope well but doesn't generalize beyond it." },
          { score: 1, label: "Not Established", desc: "The architecture is fixed and brittle. Adding data, automation, or orchestration would require essentially rebuilding the solution." },
        ],
      },
      {
        id: "ae_3",
        text: "Is there a clear 6–12 month roadmap beyond the POC?",
        anchors: [
          { score: 4, label: "Validated", desc: "A phased roadmap exists with defined milestones, responsible owners, and resource commitments for at least 12 months post-POC. It has been reviewed and socialized with leadership." },
          { score: 3, label: "Defined", desc: "A roadmap exists in draft form with directional milestones, but ownership and resource commitments beyond the initial phase are not yet secured." },
          { score: 2, label: "Emerging", desc: "There is a general intention to scale but no documented roadmap. Post-POC planning has not been initiated, and funding beyond the current phase is uncertain." },
          { score: 1, label: "Not Established", desc: "Planning stops at the POC. There is no roadmap, no post-POC commitment, and no shared expectation of what comes next." },
        ],
      },
      {
        id: "ae_4",
        text: "At what point does complexity increase, and are we prepared for it?",
        anchors: [
          { score: 4, label: "Validated", desc: "The team has explicitly mapped where complexity inflection points occur (e.g., multi-agent orchestration, cross-system data reconciliation) and has a named plan to address each. Complexity is anticipated, not ignored." },
          { score: 3, label: "Defined", desc: "The team is aware that complexity will increase but hasn't yet mapped specific inflection points or prepared mitigation strategies. Awareness exists; readiness doesn't yet." },
          { score: 2, label: "Emerging", desc: "Complexity growth is acknowledged in the abstract but not analyzed. The team expects to address it when it arrives, without a proactive plan." },
          { score: 1, label: "Not Established", desc: "Complexity growth has not been considered. The team is planning as if v1 complexity is the ceiling, with no preparation for what scaling actually requires." },
        ],
      },
      {
        id: "ae_5",
        text: "If this succeeds, does it create new strategic options—or just local optimization?",
        anchors: [
          { score: 4, label: "Validated", desc: "Success demonstrably opens new strategic doors—new market capabilities, competitive differentiation, or platform optionality that didn't exist before. The use case is a strategic enabler, not just a performance improvement." },
          { score: 3, label: "Defined", desc: "Success delivers meaningful value within the function and creates some basis for expansion, but the strategic optionality is incremental rather than transformative." },
          { score: 2, label: "Emerging", desc: "Success optimizes a specific process or team. The benefits are real but localized, with limited ability to generate strategic leverage beyond the immediate scope." },
          { score: 1, label: "Not Established", desc: "Success produces efficiency within a narrow context only. Even the most optimistic outcome doesn't create meaningful strategic options or organizational capability uplift." },
        ],
      },
    ],
  },
];

const VERDICTS = [
  { tier: "Accelerate", min: 85, max: 100, color: "#3D6B45", bg: "#E8F0E9", desc: "Strong across all dimensions. Pursue now with full resource commitment and executive visibility." },
  { tier: "Advance with Conditions", min: 65, max: 84, color: "#5B7E3D", bg: "#EEF2E4", desc: "Viable but specific gaps must close before execution begins. Name conditions explicitly." },
  { tier: "Reassess", min: 40, max: 64, color: "#A67C37", bg: "#F5F0E0", desc: "Structural barriers exist. Reframe scope, resequence, or address foundational gaps first." },
  { tier: "Defer", min: 0, max: 39, color: "#8B4D3B", bg: "#F2E8E4", desc: "Premature given current organizational or technical state. Revisit in a future planning cycle." },
];

const DIMENSION_COLORS = {
  business_impact: "#3D6B45",
  speed_to_value: "#4A7B52",
  integration_simplicity: "#5B8A60",
  reusability: "#6D9A6E",
  ability_to_evolve: "#7EAA7C",
};

// ─── STYLES ────────────────────────────────────────────────────────────────────

const COLORS = {
  bg: "#FAFAF7",
  card: "#FFFFFF",
  cardBorder: "#E8E6E1",
  cardShadow: "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
  cardShadowHover: "0 4px 12px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04)",
  primary: "#3D5A3E",
  primaryLight: "#E8F0E9",
  primaryMid: "#C2D4C4",
  accent: "#4A7B52",
  textPrimary: "#1A1A18",
  textSecondary: "#5C5C58",
  textMuted: "#8A8A86",
  divider: "#E8E6E1",
  selected: "#3D5A3E",
  selectedBg: "#EDF3EE",
  unselected: "#F5F5F2",
  unselectedHover: "#EEEEEA",
  scoreActive: "#3D5A3E",
  scoreInactive: "#D4D4D0",
};

// ─── SCORING LOGIC ─────────────────────────────────────────────────────────────

function computeResults(scores) {
  const dimResults = DIMENSIONS.map((dim) => {
    const qScores = dim.questions.map((q) => scores[q.id] || 0);
    const rawSum = qScores.reduce((a, b) => a + b, 0);
    const rawAvg = rawSum / 5;
    const pct = (rawSum / 20) * 100;
    const weighted = pct * dim.weight;
    const lowestQ = dim.questions.reduce((low, q) => {
      const s = scores[q.id] || 0;
      return s < (scores[low.id] || 5) ? q : low;
    }, dim.questions[0]);
    const criticalGaps = dim.questions.filter((q) => scores[q.id] === 1);
    return {
      ...dim,
      rawSum,
      rawAvg,
      pct: Math.round(pct),
      weighted,
      lowestQ,
      lowestScore: scores[lowestQ.id],
      criticalGaps,
      qScores,
    };
  });

  const composite = Math.round(dimResults.reduce((sum, d) => sum + d.weighted, 0));
  const verdict = VERDICTS.find((v) => composite >= v.min && composite <= v.max) || VERDICTS[3];
  const weakest = [...dimResults].sort((a, b) => a.pct - b.pct)[0];
  const strongest = [...dimResults].sort((a, b) => b.pct - a.pct)[0];
  const allCritical = dimResults.flatMap((d) => d.criticalGaps.map((q) => ({ dim: d.name, question: q.text })));
  const spread = strongest.pct - weakest.pct;

  return { dimResults, composite, verdict, weakest, strongest, allCritical, spread };
}

function generateNarrative(results) {
  const { composite, verdict, weakest, strongest, allCritical, spread, dimResults } = results;
  const lines = [];

  // Verdict headline
  lines.push(`This use case scores ${composite}/100, placing it in the "${verdict.tier}" tier. ${verdict.desc}`);

  // Strength
  if (strongest.pct >= 75) {
    lines.push(`The strongest dimension is ${strongest.name} at ${strongest.pct}%, indicating solid organizational readiness in this area.`);
  }

  // Weakness
  lines.push(`The most exposed dimension is ${weakest.name} at ${weakest.pct}%. ${weakest.rationale} This is where advisory focus should concentrate before committing execution resources.`);

  // Spread
  if (spread >= 30) {
    lines.push(`The ${spread}-point spread between the strongest and weakest dimensions signals an imbalanced profile. The use case may look viable from one angle but carries hidden risk in ${weakest.name.toLowerCase()}.`);
  }

  // Critical gaps
  if (allCritical.length > 0) {
    const gapList = allCritical.map((g) => `"${g.question}" (${g.dim})`);
    lines.push(`Critical gaps flagged (scored "Not Established"): ${gapList.join("; ")}. Each of these represents a structural barrier—not a nuance—that must be resolved before execution is justified.`);
  }

  // Conditions (for Advance tier)
  if (verdict.tier === "Advance with Conditions") {
    const belowThreshold = dimResults.filter((d) => d.pct < 65).map((d) => d.name);
    if (belowThreshold.length > 0) {
      lines.push(`For this use case to advance, the following dimensions must close to at least 65%: ${belowThreshold.join(", ")}. Name the specific conditions, owners, and timelines required.`);
    }
  }

  // Reassess guidance
  if (verdict.tier === "Reassess") {
    lines.push(`Before revisiting this use case, the organization should address the foundational gaps in ${weakest.name.toLowerCase()} and determine whether the scope can be narrowed to a more viable initial deployment.`);
  }

  // Defer guidance
  if (verdict.tier === "Defer") {
    lines.push(`This use case is not ready for execution investment. The scoring pattern suggests the organization should focus on building foundational readiness—particularly in ${weakest.name.toLowerCase()}—before this use case enters the portfolio pipeline.`);
  }

  return lines;
}

// ─── COMPONENTS ────────────────────────────────────────────────────────────────

function Header() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 0", borderBottom: `1px solid ${COLORS.divider}`, marginBottom: 32 }}>
      <div style={{ width: 36, height: 36, borderRadius: 8, background: COLORS.primary, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
      </div>
      <div>
        <div style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 16, fontWeight: 700, color: COLORS.textPrimary, letterSpacing: "-0.01em" }}>
          Use Case Viability Diagnostic
        </div>
        <div style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 12, color: COLORS.textMuted, letterSpacing: "0.01em" }}>
          AI Advisory — Five-Dimension Assessment
        </div>
      </div>
      <div style={{ marginLeft: "auto", fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 11, color: COLORS.textMuted, letterSpacing: "0.03em", textTransform: "uppercase" }}>
        Uniphore AI Advisory
      </div>
    </div>
  );
}

function ProgressBar({ currentStep, totalSteps }) {
  return (
    <div style={{ display: "flex", gap: 4, marginBottom: 32 }}>
      {Array.from({ length: totalSteps }, (_, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            height: 3,
            borderRadius: 2,
            background: i <= currentStep ? COLORS.primary : COLORS.divider,
            transition: "background 0.3s ease",
          }}
        />
      ))}
    </div>
  );
}

function IntakeScreen({ metadata, setMetadata, onStart }) {
  const canStart = metadata.useCaseName.trim().length > 0;
  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <div style={{ textAlign: "center", marginBottom: 48 }}>
        <div style={{ width: 64, height: 64, borderRadius: 16, background: COLORS.primaryLight, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={COLORS.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </div>
        <h1 style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 28, fontWeight: 700, color: COLORS.textPrimary, margin: "0 0 8px", letterSpacing: "-0.02em" }}>
          Use Case Viability Diagnostic
        </h1>
        <p style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 15, color: COLORS.textSecondary, margin: 0, lineHeight: 1.6, maxWidth: 480, marginLeft: "auto", marginRight: "auto" }}>
          A structured assessment that stress-tests use case candidates across five weighted dimensions before committing execution resources.
        </p>
      </div>

      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.cardBorder}`, borderRadius: 12, padding: 32, boxShadow: COLORS.cardShadow }}>
        <div style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 11, fontWeight: 600, color: COLORS.textMuted, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 20 }}>
          Assessment Context
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 13, fontWeight: 600, color: COLORS.textPrimary, display: "block", marginBottom: 6 }}>
            Use Case Name <span style={{ color: "#C0392B" }}>*</span>
          </label>
          <input
            type="text"
            value={metadata.useCaseName}
            onChange={(e) => setMetadata({ ...metadata, useCaseName: e.target.value })}
            placeholder="e.g., Automated Claims Triage & Routing"
            style={{
              width: "100%",
              padding: "10px 14px",
              border: `1px solid ${COLORS.cardBorder}`,
              borderRadius: 8,
              fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif",
              fontSize: 14,
              color: COLORS.textPrimary,
              background: COLORS.bg,
              outline: "none",
              boxSizing: "border-box",
              transition: "border-color 0.2s",
            }}
            onFocus={(e) => (e.target.style.borderColor = COLORS.primary)}
            onBlur={(e) => (e.target.style.borderColor = COLORS.cardBorder)}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
          <div>
            <label style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 13, fontWeight: 600, color: COLORS.textPrimary, display: "block", marginBottom: 6 }}>
              Client Name
            </label>
            <input
              type="text"
              value={metadata.clientName}
              onChange={(e) => setMetadata({ ...metadata, clientName: e.target.value })}
              placeholder="Optional"
              style={{
                width: "100%", padding: "10px 14px", border: `1px solid ${COLORS.cardBorder}`, borderRadius: 8,
                fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 14, color: COLORS.textPrimary,
                background: COLORS.bg, outline: "none", boxSizing: "border-box",
              }}
            />
          </div>
          <div>
            <label style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 13, fontWeight: 600, color: COLORS.textPrimary, display: "block", marginBottom: 6 }}>
              Business Function
            </label>
            <input
              type="text"
              value={metadata.businessFunction}
              onChange={(e) => setMetadata({ ...metadata, businessFunction: e.target.value })}
              placeholder="Optional"
              style={{
                width: "100%", padding: "10px 14px", border: `1px solid ${COLORS.cardBorder}`, borderRadius: 8,
                fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 14, color: COLORS.textPrimary,
                background: COLORS.bg, outline: "none", boxSizing: "border-box",
              }}
            />
          </div>
        </div>

        <div style={{ marginBottom: 28 }}>
          <label style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 13, fontWeight: 600, color: COLORS.textPrimary, display: "block", marginBottom: 6 }}>
            Date
          </label>
          <input
            type="date"
            value={metadata.date}
            onChange={(e) => setMetadata({ ...metadata, date: e.target.value })}
            style={{
              width: 200, padding: "10px 14px", border: `1px solid ${COLORS.cardBorder}`, borderRadius: 8,
              fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 14, color: COLORS.textPrimary,
              background: COLORS.bg, outline: "none", boxSizing: "border-box",
            }}
          />
        </div>

        <button
          onClick={onStart}
          disabled={!canStart}
          style={{
            width: "100%",
            padding: "12px 24px",
            background: canStart ? COLORS.primary : COLORS.scoreInactive,
            color: "#FFFFFF",
            border: "none",
            borderRadius: 8,
            fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif",
            fontSize: 14,
            fontWeight: 600,
            cursor: canStart ? "pointer" : "not-allowed",
            transition: "all 0.2s",
            letterSpacing: "0.01em",
          }}
        >
          Begin Assessment
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8, marginTop: 32 }}>
        {DIMENSIONS.map((dim) => (
          <div
            key={dim.id}
            style={{
              background: COLORS.card,
              border: `1px solid ${COLORS.cardBorder}`,
              borderRadius: 8,
              padding: "12px 10px",
              textAlign: "center",
            }}
          >
            <div style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 18, fontWeight: 700, color: COLORS.primary }}>
              {dim.weightLabel}
            </div>
            <div style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 10, color: COLORS.textMuted, marginTop: 4, lineHeight: 1.3, letterSpacing: "0.01em" }}>
              {dim.name}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DimensionScreen({ dimension, dimIndex, scores, setScores, onNext, onBack }) {
  const allAnswered = dimension.questions.every((q) => scores[q.id] > 0);

  return (
    <div style={{ maxWidth: 800, margin: "0 auto" }}>
      {/* Dimension header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <span style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            padding: "4px 10px", borderRadius: 6, background: COLORS.primaryLight,
            fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 11, fontWeight: 700,
            color: COLORS.primary, letterSpacing: "0.03em",
          }}>
            {dimIndex + 1} of 5
          </span>
          <span style={{
            fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 11,
            color: COLORS.textMuted, letterSpacing: "0.03em", textTransform: "uppercase", fontWeight: 600,
          }}>
            Weight: {dimension.weightLabel}
          </span>
        </div>
        <h2 style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 24, fontWeight: 700, color: COLORS.textPrimary, margin: "0 0 8px", letterSpacing: "-0.01em" }}>
          {dimension.name}
        </h2>
        <p style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 14, color: COLORS.textSecondary, margin: 0, lineHeight: 1.5 }}>
          <strong>Strategic question:</strong> {dimension.strategic}
        </p>
        <p style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 13, color: COLORS.textMuted, margin: "4px 0 0", lineHeight: 1.5, fontStyle: "italic" }}>
          Protects against: {dimension.protects}
        </p>
      </div>

      {/* Questions */}
      {dimension.questions.map((q, qIdx) => (
        <div
          key={q.id}
          style={{
            background: COLORS.card,
            border: `1px solid ${scores[q.id] ? COLORS.primaryMid : COLORS.cardBorder}`,
            borderRadius: 12,
            padding: 24,
            marginBottom: 16,
            boxShadow: COLORS.cardShadow,
            transition: "border-color 0.2s",
          }}
        >
          <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
            <span style={{
              fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 12, fontWeight: 700,
              color: COLORS.primary, minWidth: 28,
            }}>
              Q{qIdx + 1}.
            </span>
            <span style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 14, fontWeight: 600, color: COLORS.textPrimary, lineHeight: 1.5 }}>
              {q.text}
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingLeft: 38 }}>
            {q.anchors.map((anchor) => {
              const isSelected = scores[q.id] === anchor.score;
              return (
                <button
                  key={anchor.score}
                  onClick={() => setScores({ ...scores, [q.id]: anchor.score })}
                  style={{
                    display: "flex",
                    gap: 12,
                    alignItems: "flex-start",
                    padding: "12px 14px",
                    border: `1.5px solid ${isSelected ? COLORS.primary : COLORS.cardBorder}`,
                    borderRadius: 8,
                    background: isSelected ? COLORS.selectedBg : COLORS.card,
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "all 0.15s ease",
                    width: "100%",
                    boxSizing: "border-box",
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) e.currentTarget.style.background = COLORS.unselectedHover;
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) e.currentTarget.style.background = COLORS.card;
                  }}
                >
                  <div style={{
                    minWidth: 22, height: 22, borderRadius: "50%",
                    border: `2px solid ${isSelected ? COLORS.primary : COLORS.scoreInactive}`,
                    background: isSelected ? COLORS.primary : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    marginTop: 1, transition: "all 0.15s",
                    flexShrink: 0,
                  }}>
                    {isSelected && (
                      <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 12, fontWeight: 700,
                      color: isSelected ? COLORS.primary : COLORS.textSecondary,
                      marginBottom: 3, letterSpacing: "0.02em",
                    }}>
                      {anchor.score} — {anchor.label}
                    </div>
                    <div style={{
                      fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 13,
                      color: isSelected ? COLORS.textPrimary : COLORS.textSecondary,
                      lineHeight: 1.55,
                      opacity: isSelected ? 1 : 0.8,
                    }}>
                      {anchor.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {/* Navigation */}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 28, paddingBottom: 40 }}>
        <button
          onClick={onBack}
          style={{
            padding: "10px 24px",
            background: "transparent",
            color: COLORS.textSecondary,
            border: `1px solid ${COLORS.cardBorder}`,
            borderRadius: 8,
            fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {dimIndex === 0 ? "Back to Setup" : "Previous Dimension"}
        </button>
        <button
          onClick={onNext}
          disabled={!allAnswered}
          style={{
            padding: "10px 28px",
            background: allAnswered ? COLORS.primary : COLORS.scoreInactive,
            color: "#FFFFFF",
            border: "none",
            borderRadius: 8,
            fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif",
            fontSize: 13,
            fontWeight: 600,
            cursor: allAnswered ? "pointer" : "not-allowed",
            transition: "all 0.2s",
          }}
        >
          {dimIndex === 4 ? "View Results" : "Next Dimension →"}
        </button>
      </div>
    </div>
  );
}

function Dashboard({ metadata, scores, onRestart }) {
  const dashRef = useRef(null);
  const results = computeResults(scores);
  const narrative = generateNarrative(results);

  const radarData = results.dimResults.map((d) => ({
    dimension: d.name,
    score: d.pct,
    fullMark: 100,
  }));

  const handleExportPNG = useCallback(async () => {
    const el = dashRef.current;
    if (!el) return;
    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(el, { scale: 2, backgroundColor: COLORS.bg, useCORS: true });
      const link = document.createElement("a");
      link.download = `Viability_Diagnostic_${metadata.useCaseName.replace(/\s+/g, "_")}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (err) {
      // Fallback: use native approach
      const printW = window.open("", "_blank");
      printW.document.write(`<html><body style="margin:0">${el.outerHTML}</body></html>`);
      printW.document.close();
      printW.print();
    }
  }, [metadata.useCaseName]);

  const handleExportPDF = useCallback(async () => {
    // Use print dialog as PDF generation
    const el = dashRef.current;
    if (!el) return;
    const printContent = el.innerHTML;
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
        <head>
          <title>Viability Diagnostic — ${metadata.useCaseName}</title>
          <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { font-family: 'DM Sans', system-ui, sans-serif; background: ${COLORS.bg}; padding: 32px; }
            @media print { body { padding: 16px; } }
          </style>
        </head>
        <body>${printContent}</body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => printWindow.print(), 500);
  }, [metadata.useCaseName]);

  const verdictColor = results.verdict.color;
  const verdictBg = results.verdict.bg;

  return (
    <div style={{ maxWidth: 880, margin: "0 auto" }}>
      {/* Export buttons */}
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginBottom: 16 }}>
        <button
          onClick={handleExportPDF}
          style={{
            padding: "8px 16px", background: COLORS.card, border: `1px solid ${COLORS.cardBorder}`,
            borderRadius: 6, fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif",
            fontSize: 12, fontWeight: 600, color: COLORS.textSecondary, cursor: "pointer",
            display: "flex", alignItems: "center", gap: 6,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
          Export PDF
        </button>
        <button
          onClick={handleExportPNG}
          style={{
            padding: "8px 16px", background: COLORS.card, border: `1px solid ${COLORS.cardBorder}`,
            borderRadius: 6, fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif",
            fontSize: 12, fontWeight: 600, color: COLORS.textSecondary, cursor: "pointer",
            display: "flex", alignItems: "center", gap: 6,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21,15 16,10 5,21"/></svg>
          Export Image
        </button>
        <button
          onClick={onRestart}
          style={{
            padding: "8px 16px", background: COLORS.primary, border: "none",
            borderRadius: 6, fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif",
            fontSize: 12, fontWeight: 600, color: "#FFF", cursor: "pointer",
            display: "flex", alignItems: "center", gap: 6,
          }}
        >
          New Assessment
        </button>
      </div>

      {/* Dashboard content */}
      <div ref={dashRef} style={{ background: COLORS.bg, padding: 4 }}>
        {/* Meta header */}
        <div style={{
          background: COLORS.card, border: `1px solid ${COLORS.cardBorder}`, borderRadius: 12,
          padding: "20px 28px", marginBottom: 16, boxShadow: COLORS.cardShadow,
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <div>
            <div style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 11, fontWeight: 600, color: COLORS.textMuted, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 6 }}>
              Use Case Viability Diagnostic
            </div>
            <div style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 22, fontWeight: 700, color: COLORS.textPrimary, letterSpacing: "-0.01em" }}>
              {metadata.useCaseName}
            </div>
            <div style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 13, color: COLORS.textMuted, marginTop: 4 }}>
              {[metadata.clientName, metadata.businessFunction, metadata.date].filter(Boolean).join("  ·  ")}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 11, color: COLORS.textMuted, letterSpacing: "0.04em", textTransform: "uppercase", marginBottom: 4 }}>
              Uniphore AI Advisory
            </div>
          </div>
        </div>

        {/* Verdict + Radar row */}
        <div style={{ display: "grid", gridTemplateColumns: "340px 1fr", gap: 16, marginBottom: 16 }}>
          {/* Verdict card */}
          <div style={{
            background: COLORS.card, border: `1px solid ${COLORS.cardBorder}`, borderRadius: 12,
            padding: 28, boxShadow: COLORS.cardShadow, display: "flex", flexDirection: "column",
          }}>
            <div style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 11, fontWeight: 600, color: COLORS.textMuted, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 16 }}>
              Composite Score
            </div>
            <div style={{ textAlign: "center", flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <div style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 72, fontWeight: 700, color: verdictColor, lineHeight: 1, letterSpacing: "-0.03em" }}>
                {results.composite}
              </div>
              <div style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 13, color: COLORS.textMuted, marginTop: 4 }}>
                out of 100
              </div>
              <div style={{
                display: "inline-block", margin: "16px auto 0", padding: "8px 20px",
                background: verdictBg, borderRadius: 8, border: `1px solid ${verdictColor}20`,
              }}>
                <div style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 16, fontWeight: 700, color: verdictColor, letterSpacing: "0.01em" }}>
                  {results.verdict.tier}
                </div>
              </div>
            </div>

            {/* Dimension bars */}
            <div style={{ marginTop: 24 }}>
              {results.dimResults.map((d) => (
                <div key={d.id} style={{ marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 11, fontWeight: 600, color: COLORS.textSecondary }}>
                      {d.name}
                    </span>
                    <span style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 11, fontWeight: 700, color: COLORS.textPrimary }}>
                      {d.pct}%
                    </span>
                  </div>
                  <div style={{ height: 6, borderRadius: 3, background: COLORS.divider }}>
                    <div style={{
                      height: "100%", borderRadius: 3,
                      background: COLORS.primary,
                      width: `${d.pct}%`, transition: "width 0.6s ease",
                    }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Radar chart */}
          <div style={{
            background: COLORS.card, border: `1px solid ${COLORS.cardBorder}`, borderRadius: 12,
            padding: 28, boxShadow: COLORS.cardShadow,
          }}>
            <div style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 11, fontWeight: 600, color: COLORS.textMuted, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}>
              Dimension Profile
            </div>
            <ResponsiveContainer width="100%" height={340}>
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="72%">
                <PolarGrid stroke={COLORS.divider} />
                <PolarAngleAxis
                  dataKey="dimension"
                  tick={{
                    fontSize: 11,
                    fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif",
                    fill: COLORS.textSecondary,
                    fontWeight: 600,
                  }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tick={{ fontSize: 10, fill: COLORS.textMuted }}
                  tickCount={5}
                />
                <Radar
                  name="Score"
                  dataKey="score"
                  stroke={COLORS.primary}
                  fill={COLORS.primary}
                  fillOpacity={0.15}
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: COLORS.primary, strokeWidth: 0 }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Narrative insights */}
        <div style={{
          background: COLORS.card, border: `1px solid ${COLORS.cardBorder}`, borderRadius: 12,
          padding: 28, boxShadow: COLORS.cardShadow, marginBottom: 16,
        }}>
          <div style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 11, fontWeight: 600, color: COLORS.textMuted, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 16 }}>
            Advisory Insights
          </div>
          {narrative.map((line, i) => (
            <p key={i} style={{
              fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 14,
              color: i === 0 ? COLORS.textPrimary : COLORS.textSecondary,
              lineHeight: 1.65, marginBottom: i < narrative.length - 1 ? 14 : 0,
              fontWeight: i === 0 ? 600 : 400,
            }}>
              {line}
            </p>
          ))}
        </div>

        {/* Tier reference */}
        <div style={{
          background: COLORS.card, border: `1px solid ${COLORS.cardBorder}`, borderRadius: 12,
          padding: 28, boxShadow: COLORS.cardShadow,
        }}>
          <div style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 11, fontWeight: 600, color: COLORS.textMuted, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 16 }}>
            Verdict Tier Reference
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
            {VERDICTS.map((v) => {
              const isActive = v.tier === results.verdict.tier;
              return (
                <div key={v.tier} style={{
                  padding: "14px 12px", borderRadius: 8,
                  background: isActive ? v.bg : COLORS.bg,
                  border: `1.5px solid ${isActive ? v.color : "transparent"}`,
                  opacity: isActive ? 1 : 0.6,
                }}>
                  <div style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 12, fontWeight: 700, color: v.color, marginBottom: 4 }}>
                    {v.tier}
                  </div>
                  <div style={{ fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif", fontSize: 11, color: COLORS.textMuted }}>
                    {v.min}–{v.max === 100 ? "100" : v.max}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ──────────────────────────────────────────────────────────────────

export default function App() {
  const [screen, setScreen] = useState("intake"); // intake | dim_0..dim_4 | dashboard
  const [metadata, setMetadata] = useState({
    useCaseName: "",
    clientName: "",
    businessFunction: "",
    date: new Date().toISOString().split("T")[0],
  });
  const [scores, setScores] = useState({});

  // Font loaded via layout.js

  const scrollToTop = () => window.scrollTo?.({ top: 0, behavior: "smooth" });

  const handleStart = () => { setScreen("dim_0"); scrollToTop(); };
  const handleRestart = () => { setScreen("intake"); setScores({}); setMetadata({ useCaseName: "", clientName: "", businessFunction: "", date: new Date().toISOString().split("T")[0] }); scrollToTop(); };

  const handleDimNext = (idx) => {
    if (idx === 4) { setScreen("dashboard"); }
    else { setScreen(`dim_${idx + 1}`); }
    scrollToTop();
  };

  const handleDimBack = (idx) => {
    if (idx === 0) { setScreen("intake"); }
    else { setScreen(`dim_${idx - 1}`); }
    scrollToTop();
  };

  const currentDimIndex = screen.startsWith("dim_") ? parseInt(screen.split("_")[1]) : -1;
  const totalSteps = 7; // intake + 5 dims + dashboard
  const currentStep = screen === "intake" ? 0 : screen === "dashboard" ? 6 : currentDimIndex + 1;

  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg, padding: "0 24px" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <Header />
        {screen !== "intake" && <ProgressBar currentStep={currentStep} totalSteps={totalSteps} />}

        {screen === "intake" && (
          <IntakeScreen metadata={metadata} setMetadata={setMetadata} onStart={handleStart} />
        )}

        {currentDimIndex >= 0 && currentDimIndex <= 4 && (
          <DimensionScreen
            dimension={DIMENSIONS[currentDimIndex]}
            dimIndex={currentDimIndex}
            scores={scores}
            setScores={setScores}
            onNext={() => handleDimNext(currentDimIndex)}
            onBack={() => handleDimBack(currentDimIndex)}
          />
        )}

        {screen === "dashboard" && (
          <Dashboard metadata={metadata} scores={scores} onRestart={handleRestart} />
        )}

        {/* Footer */}
        <div style={{
          textAlign: "center", padding: "32px 0 24px",
          fontFamily: "'DM Sans', 'Instrument Sans', system-ui, sans-serif",
          fontSize: 11, color: COLORS.textMuted, borderTop: `1px solid ${COLORS.divider}`,
          marginTop: 48,
        }}>
          Use Case Viability Diagnostic · Five-Dimension Assessment Framework · Uniphore AI Advisory
        </div>
      </div>
    </div>
  );
}
