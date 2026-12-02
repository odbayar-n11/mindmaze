import type { Metadata, Viewport } from 'next';
import { preload } from 'react-dom';
import MindMazeSite from '@/components/mindmaze/MindMazeSite';

export const metadata: Metadata = {
  title: { absolute: 'MindMaze' },
  description:
    'MindMaze teaches children to think through hands-on puzzles: traditional Mongolian wooden puzzles, logic grids and strategy games that reward patience.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0d1324',
};

export default function Page() {
  // the hero waves are painted at once: start them with the HTML instead of after the CSS arrives
  preload('/img/hero-waves.jpg', { as: 'image', fetchPriority: 'high' });
  return <MindMazeSite />;
}
