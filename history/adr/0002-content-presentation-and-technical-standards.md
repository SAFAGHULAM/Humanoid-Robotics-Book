# ADR-0002: Content Presentation and Technical Standards

> **Scope**: Document decision clusters, not individual technology choices. Group related decisions that work together (e.g., "Frontend Stack" not separate ADRs for framework, styling, deployment).

- **Status:** Accepted
- **Date:** 2025-12-06
- **Feature:** 1-physical-ai-humanoid-book
- **Context:** Plan for a comprehensive book on Physical AI and Humanoid Robotics, requiring clear standards for content presentation, code examples, and technical integrations.

<!-- Significance checklist (ALL must be true to justify this ADR)
     1) Impact: Long-term consequence for architecture/platform/security?
     2) Alternatives: Multiple viable options considered with tradeoffs?
     3) Scope: Cross-cutting concern (not an isolated detail)?
     If any are false, prefer capturing as a PHR note instead of an ADR. -->

## Decision

**Diagrams and Code Blocks**: ≥2 conceptual diagrams per chapter. Code limited to Python, ROS 2 (`rclpy`), Bash, and pseudo-code.
**Case Studies Integration**: 2-3 real-world humanoid robot case studies integrated into relevant chapters.
**ROS 2 Interface**: Standardized message passing, services, and actions using `rclpy` as the primary Python API.
**Simulation Environment APIs**: Use Gazebo/Unity/Isaac Sim APIs for robot model interaction, sensor data access, and environment manipulation.
**VLA System Integration**: Defined input (natural language commands, perception data) and output (robot actions, task plans) interfaces for the VLA module.

<!-- For technology stacks, list all components:
     - Framework: Next.js 14 (App Router)
     - Styling: Tailwind CSS v3
     - Deployment: Vercel
     - State Management: React Context (start simple)
-->

## Consequences

### Positive

Visual clarity and enhanced understanding through diagrams.
Consistency in code examples and programming languages.
Practical illustration of concepts through real-world case studies.
Standardized technical interaction with robotics platforms.

<!-- Example: Integrated tooling, excellent DX, fast deploys, strong TypeScript support -->

### Negative

Limiting code languages might restrict demonstrating certain concepts in other languages (mitigated by pseudo-code).
Integration of multiple simulation APIs might increase complexity for some readers (mitigated by focusing on core principles).

<!-- Example: Vendor lock-in to Vercel, framework coupling, learning curve -->

## Alternatives Considered

**Alternative Code Languages**: Include C++ or Java for ROS 2 examples.
Why rejected: Increases complexity and diversifies focus, making it less beginner-accessible.
**Alternative Case Studies**: Dedicated chapters for detailed historical case studies.
Why rejected: Disrupts chapter flow, increases word count beyond limits.
**Alternative API Integration**: Use a single, overarching abstraction layer for all simulation environments.
Why rejected: May hide underlying platform specifics, reducing direct learning of individual tool capabilities.

<!-- Group alternatives by cluster:
     Alternative Stack A: Remix + styled-components + Cloudflare
     Alternative Stack B: Vite + vanilla CSS + AWS Amplify
     Why rejected: Less integrated, more setup complexity
-->

## References

- Feature Spec: specs/1-physical-ai-humanoid-book/spec.md
- Implementation Plan: specs/1-physical-ai-humanoid-book/plan.md
- Related ADRs: 0001-content-and-learning-architecture.md
- Evaluator Evidence: null <!-- link to eval notes/PHR showing graders and outcomes -->
