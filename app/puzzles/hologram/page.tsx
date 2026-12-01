import type { Metadata, Viewport } from 'next';
import HoloBurr from '@/components/hologram/HoloBurr';

export const metadata: Metadata = {
  title: 'Hologram Puzzle',
  description: 'Solve a six-piece burr puzzle in the air with your hands: a hologram puzzle controlled by your camera.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#03080d',
};

export default function Page() {
  return <HoloBurr />;
}
