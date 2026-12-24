'use client';

import dynamic from 'next/dynamic';

/** Loads the quick-view modal on demand. */
const QuickViewModal = dynamic(
  () => import('./QuickViewModal').then((mod) => mod.QuickViewModal),
  { ssr: false },
);

export function QuickViewHost() {
  return <QuickViewModal />;
}
