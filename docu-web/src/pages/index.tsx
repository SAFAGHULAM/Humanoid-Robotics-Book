import React from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import HomepageFeatures from '@site/src/components/HomepageFeatures';

export default function Home(): React.ReactElement {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={`${siteConfig.title} - Humanoid Robotics & Physical AI`}
      description="Bridging Digital AI with Embodied Robotics through Hands-On Learning">
      <HomepageFeatures />
    </Layout>
  );
}
