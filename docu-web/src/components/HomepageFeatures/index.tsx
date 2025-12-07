import React from 'react';
import clsx from 'clsx';
import Heading from '@theme/Heading';
import styles from './styles.module.css';
import Link from '@docusaurus/Link';

// Section 1: Hero Section
function HeroSection() {
  return (
    <div className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <Heading as="h1" className="hero__title">
          Humanoid Robotics & Physical AI
        </Heading>
        <p className="hero__subtitle">
          Bridging Digital AI with Embodied Robotics through Hands-On Learning
        </p>
        <div className={styles.buttons}>
          <Link
            className="button button--secondary button--lg"
            to="/docs/module1/">
            Explore Modules
          </Link>
          <Link
            className="button button--secondary button--lg"
            to="/docs/module1/chapter1">
            Start Learning
          </Link>
        </div>
      </div>
    </div>
  );
}

// Section 2: Module Overview
type ModuleItem = {
  title: string;
  Svg: React.ComponentType<React.ComponentProps<'svg'>>;
  description: React.ReactNode;
  link: string;
};

const ModuleList: ModuleItem[] = [
  {
    title: 'ROS 2 – The Robotic Nervous System',
    Svg: require('@site/static/img/undraw_docusaurus_mountain.svg').default,
    description: (
      <>
        Learn robot architecture, programming with <code>rclpy</code>, and URDF/TF2 for robot description.
      </>
    ),
    link: '/docs/module1',
  },
  {
    title: 'Gazebo & Unity – The Digital Twin',
    Svg: require('@site/static/img/undraw_docusaurus_tree.svg').default,
    description: (
      <>
        Understand physics simulation, sensor integration, environment building, and HRI.
      </>
    ),
    link: '/docs/module2',
  },
  {
    title: 'NVIDIA Isaac – The AI-Robot Brain',
    Svg: require('@site/static/img/undraw_docusaurus_react.svg').default,
    description: (
      <>
        AI perception, navigation, SLAM, motion planning, and reinforcement learning for humanoid control.
      </>
    ),
    link: '/docs/module3',
  },
    {
    title: 'VLA – Cognitive Robotics',
    Svg: require('@site/static/img/undraw_docusaurus_mountain.svg').default,
    description: (
      <>
        Vision-Language-Action systems, high-level task planning, and natural language understanding.
      </>
    ),
    link: '/docs/module4',
  },
];

function Module({title, Svg, description, link}: ModuleItem) {
  return (
    <div className={clsx('col col--3')}>
      <Link to={link} className={styles.cardLink}>
        <div className={clsx('card', styles.featureCard)}>
          <div className="text--center">
            <Svg className={styles.featureSvg} role="img" />
          </div>
          <div className="card__body text--center">
            <Heading as="h3">{title}</Heading>
            <p>{description}</p>
          </div>
        </div>
      </Link>
    </div>
  );
}


function ModuleOverview() {
    return (
        <section className={styles.features}>
            <div className="container">
                <div className="row">
                    {ModuleList.map((props, idx) => (
                        <Module key={idx} {...props} />
                    ))}
                </div>
            </div>
        </section>
    );
}

// Section 3: Key Features
type FeatureItem = {
  title: string;
  description: React.ReactNode;
};

const KeyFeaturesList: FeatureItem[] = [
  {
    title: 'Hands-On Learning',
    description: 'Emphasis on exercises and code examples to build practical skills.',
  },
  {
    title: 'Progressive Learning Flow',
    description: 'A structured path from ROS fundamentals to advanced AI and VLA concepts.',
  },
  {
    title: 'Capstone Project',
    description: 'Integrate all learned concepts in a real-world humanoid robotics task.',
  },
  {
    title: 'Accessible & Safe',
    description: 'Learn and experiment with complex robotics in a low-cost, safe simulation environment.',
  },
];

function KeyFeature({title, description}: FeatureItem) {
  return (
    <div className={clsx('col col--3')}>
      <div className="text--center padding-horiz--md">
        <Heading as="h3">{title}</Heading>
        <p>{description}</p>
      </div>
    </div>
  );
}

function KeyFeaturesSection() {
    return (
        <section className={styles.features}>
            <div className="container">
                <div className="row">
                    {KeyFeaturesList.map((props, idx) => (
                        <KeyFeature key={idx} {...props} />
                    ))}
                </div>
            </div>
        </section>
    );
}


// Section 4: Capstone Highlight
function CapstoneHighlight() {
  return (
    <div className={clsx(styles.capstoneSection, 'padding-vert--lg')}>
      <div className="container text--center">
        <Heading as="h2">Capstone Project: Autonomous Humanoid Task Execution</Heading>
        <p>
          The capstone project integrates all modules, combining ROS 2, simulation, AI, and VLA to achieve a comprehensive, autonomous task.
        </p>
        <div className={styles.buttons}>
          <Link
            className="button button--primary button--lg"
            to="/docs/module4/chapter13">
            View Capstone Chapter
          </Link>
        </div>
      </div>
    </div>
  );
}


// Main Component
export default function HomepageFeatures(): React.ReactElement {
  return (
    <>
      <HeroSection />
      <main>
        <ModuleOverview />
        <KeyFeaturesSection />
        <CapstoneHighlight />
      </main>
    </>
  );
}