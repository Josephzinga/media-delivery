import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';

export const metadata: Metadata = { title: 'Politique de confidentialité' };

export default function PolitiqueConfidentialitePage() {
  return <LegalPage slug="politique-confidentialite" fallbackTitle="Politique de confidentialité" />;
}
