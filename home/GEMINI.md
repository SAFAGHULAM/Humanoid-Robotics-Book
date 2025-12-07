# Homepage Features - Humanoid Robotics Book

**Implementation Path**:  
`L:\humanoid-robotics-book\docu-web\src\components\HomepageFeatures\index.tsx`

This document describes the homepage layout, structure, and content for the Humanoid Robotics Book website. The homepage will serve as the landing page for readers, giving an overview of the book, modules, key features, and the capstone project.

---

## 1. Hero Section

**Purpose**: Introduce the book, its focus, and immediate value to the reader.  

**Content**:
- Title: "Humanoid Robotics & Physical AI"
- Subtitle: "Bridging Digital AI with Embodied Robotics through Hands-On Learning"
- Call-to-Action (CTA) buttons:
  - `Explore Modules` → links to `/docs/modules/module1/`
  - `Start Learning` → links to first chapter `/docs/modules/module1/chapter1`

**Design Notes**:
- Full-width hero with background illustration (humanoid robot or AI concept)
- Bold, large title with clear typography
- CTA buttons styled consistently with Docusaurus theme

---

## 2. Module Overview Section

**Purpose**: Show the four main modules of the book with short descriptions and icons/images.

**Modules**:

| Module | Description |
|--------|-------------|
| ROS 2 – The Robotic Nervous System | Learn robot architecture, programming with `rclpy`, and URDF/TF2 for robot description |
| Gazebo & Unity – The Digital Twin | Understand physics simulation, sensor integration, environment building, and HRI |
| NVIDIA Isaac – The AI-Robot Brain | AI perception, navigation, SLAM, motion planning, and reinforcement learning for humanoid control |
| VLA – Cognitive Robotics | Vision-Language-Action systems, high-level task planning, natural language understanding |

**Design Notes**:
- Each module represented as a feature card with title, icon/image, and short description
- Cards arranged in a grid (3-4 columns depending on screen width)
- Clickable cards link to respective module introduction page

---

## 3. Key Features Section

**Purpose**: Highlight the strengths and unique aspects of the book.

**Features**:
- Hands-On Learning: Emphasis on exercises and code examples
- Progressive Learning Flow: ROS → Simulation → AI → VLA
- Capstone Project: Integration of all concepts for a real-world humanoid robotics task
- Accessibility: Simulations for safe, low-cost learning

**Design Notes**:
- Reuse Docusaurus `FeatureList` style
- Include relevant SVGs or illustrations for each feature
- Layout: horizontal row with equal spacing

---

## 4. Capstone Highlight Section

**Purpose**: Showcase the book’s capstone project to engage readers.

**Content**:
- Title: "Capstone Project: Autonomous Humanoid Task Execution"
- Description: Explain that the capstone integrates all modules, combining ROS 2, simulation, AI, and VLA
- CTA: `View Capstone Chapter` → links to `/docs/modules/module4/chapter12`

**Design Notes**:
- Use a highlighted container or card to draw attention
- Optional background image or schematic of humanoid performing a task

---

## 5. Implementation Guidelines

**Code Integration**:
- Replace the existing `index.tsx` at `L:\humanoid-robotics-book\docu-web\src\components\HomepageFeatures\index.tsx` with this structure
- Hero section should be a separate component for flexibility
- Module overview and key features rendered as reusable React components
- Use static images in `docu-web/static/img/moduleX/` for each module
- Ensure responsive layout for desktop and mobile

**Styling**:
- Follow `styles.module.css` conventions
- Maintain Docusaurus theme consistency
- Use `clsx` for conditional class handling

---

## 6. Notes for Claude / Developer

- Read all content from:
  - `plan.md`
  - `spec.md`
  - `tasks.md`
  - `docs/modules/module1-4/chapter*.md`
- Build the homepage in `L:\humanoid-robotics-book\docu-web\src\components\HomepageFeatures\index.tsx`
- Focus on clarity, structured layout, and engaging visual hierarchy
- Maintain consistent links to the Docusaurus documentation structure
