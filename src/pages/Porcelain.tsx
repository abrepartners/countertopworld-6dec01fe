import StonePageLayout from '@/components/StonePageLayout';
import { stonePages } from '@/data/stonePages';

// Content lives in src/data/stonePages.ts (shared with scripts/prerender.mjs).
export default function PorcelainPage() {
  return <StonePageLayout data={stonePages['porcelain']} />;
}
