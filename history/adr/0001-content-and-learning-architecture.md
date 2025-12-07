# ADR-0001: Content and Learning Architecture

> **Scope**: Document decision clusters, not individual technology choices. Group related decisions that work together (e.g., "Frontend Stack" not separate ADRs for framework, styling, deployment).
- **Status:** Accepted
- **Date:** 2025-12-06/sp.tasks
- **Feature:** 1-physical-ai-humanoid-book
- **Context:** Plan for a comprehensive book on Physical AI and Humanoid Robotics, bridging digital AI with embodied robotics, providing hands-on learning. The content generation strategy needs a clear structure and learning approach.

<!-- Significance checklist (ALL must be true to justify this ADR)
     1) Impact: Long-term consequence for architecture/platform/security?
     2) Alternatives: Multiple viable options considered with tradeoffs?
     3) Scope: Cross-cutting concern (not an isolated detail)?
     If any are false, prefer capturing as a PHR note instead of an ADR. -->

## Decision

**Book Structure**: Structured into four main modules (ROS 2, Gazebo/Unity, NVIDIA Isaac, VLA), each containing 2-3 chapters, following Docusaurus documentation structure. `docs` directory for Markdown content, `static/img` for visual assets.
**Module Order**: ROS 2 → Simulation → AI/Control → VLA, ensuring a progressive learning flow.
**Chapter Flow**: Within modules, chapters move from setup/architecture to specific functionalities and then integration.
**Learning Balance**: Prioritizing hands-on exercises and examples. Concepts introduced and explained as needed to support practical implementation.
**Environment**: Simulation (Gazebo, Unity, Isaac Sim) as the primary environment for exercises. Real-world examples for context and capstone.

<!-- For technology stacks, list all components:
     - Framework: Next.js 14 (App Router)
     - Styling: Tailwind CSS v3
     - Deployment: Vercel
     - State Management: React Context (start simple)
-->

## Consequences

### Positive

Logical and progressive learning path for readers.
Enhanced understanding through immediate practical application.
Accessibility and safety due to primary use of simulation.
Clear content organization within Docusaurus structure.

<!-- Example: Integrated tooling, excellent DX, fast deploys, strong TypeScript support -->

### Negative

Potential for some readers to desire more in-depth theoretical derivations upfront.
Reliance on simulation might limit direct exposure to physical hardware challenges (mitigated by real-world context/capstone).

<!-- Example: Vendor lock-in to Vercel, framework coupling, learning curve -->

## Alternatives Considered

**Alternative Module Order**: Start with AI/Control or VLA, then move to ROS 2 and simulation.
Why rejected: Less foundational, harder for beginners to grasp without robotics basics.
**Alternative Learning Balance**: Conceptual-first approach with extensive theoretical explanations before practical exercises.
Why rejected: Less engaging for hands-on learners, delays practical application.
**Alternative Environment**: Primary focus on real-world robot hardware for all exercises.
Why rejected: High cost, accessibility issues for readers, safety concerns.

<!-- Group alternatives by cluster:
     Alternative Stack A: Remix + styled-components + Cloudflare
     Alternative Stack B: Vite + vanilla CSS + AWS Amplify
     Why rejected: Less integrated, more setup complexity
-->

## References

- Feature Spec: specs/1-physical-ai-humanoid-book/spec.md
- Implementation Plan: specs/1-physical-ai-humanoid-book/plan.md
- Related ADRs: null
- Evaluator Evidence: null <!-- link to eval notes/PHR showing graders and outcomes -->
