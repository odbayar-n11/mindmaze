import type { Metadata } from 'next';
import ResearchPage from '@/components/research/ResearchPage';

export const metadata: Metadata = {
  title: 'Research',
  description:
    'A study of 114 urban and rural Mongolian students shows that seven weeks with traditional Mongolian mechanical puzzles improved working memory, attention and persistence.',
};

export default function Page() {
  return <ResearchPage />;
}
