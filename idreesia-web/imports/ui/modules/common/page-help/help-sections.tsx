import React, { type ReactNode } from 'react';

/** One titled block of a page's help. */
export const HelpSection = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="page-help-section">
    <div className="page-help-section-title">{title}</div>
    <div className="page-help-section-body">{children}</div>
  </section>
);
