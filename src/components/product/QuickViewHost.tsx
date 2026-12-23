'use client';

import dynamic from 'next/dynamic';

/** Loaded on demand: the modal (and HeroUI with it) stays out of the first bundle. */
const QuickViewModal = dynamic(
  () => import('./QuickViewModal').then((mod) => mod.QuickViewModal),
  { ssr: false },
);

export function QuickViewHost() {
  return <QuickViewModal />;
}
