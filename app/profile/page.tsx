import type { Metadata } from 'next';
import ProfilePage from '@/components/profile/ProfilePage';

export const metadata: Metadata = {
  title: 'Profile',
  description: 'Your MindMaze profile.',
};

export default function Page() {
  return <ProfilePage />;
}
