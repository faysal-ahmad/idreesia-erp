import React, { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

interface PageHelpContextValue {
  content: ReactNode | null;
  setContent(content: ReactNode | null): void;
}

const PageHelpContext = createContext<PageHelpContextValue>({
  content: null,
  setContent: () => {},
});

/** Holds the help of the page being shown, for the layout's Help button. */
export const PageHelpProvider = ({ children }: { children: ReactNode }) => {
  const [content, setContent] = useState<ReactNode | null>(null);
  const value = useMemo(() => ({ content, setContent }), [content]);
  return <PageHelpContext.Provider value={value}>{children}</PageHelpContext.Provider>;
};

export const usePageHelpContent = () => useContext(PageHelpContext).content;

/**
 * Registers this page's help, shown from the Help button at the right of the
 * breadcrumbs. Cleared when the page unmounts so it never carries over.
 */
export const usePageHelp = (content: ReactNode) => {
  const { setContent } = useContext(PageHelpContext);

  useEffect(() => {
    setContent(content);
    return () => setContent(null);
  }, []);
};
