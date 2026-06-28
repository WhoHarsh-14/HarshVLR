import type { Metadata } from 'next';
import { StoreClient } from './StoreClient';

export const metadata: Metadata = { title: 'Daily Store' };

export default function StorePage() {
  return <StoreClient />;
}
