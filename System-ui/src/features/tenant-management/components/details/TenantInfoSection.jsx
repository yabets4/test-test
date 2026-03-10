import React from 'react';
import { SectionCard } from './CommonComponents'; // Assuming you create a common components file

const TenantInfoSection = ({ title, children, actions }) => (
  <SectionCard title={title} actions={actions}>
    <div className="space-y-6">
      {children}
    </div>
  </SectionCard>
);

export default TenantInfoSection;