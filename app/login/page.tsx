import type { Metadata } from 'next';
import LoginPage from '@/components/login/LoginPage';

export const metadata: Metadata = {
  title: 'Log in',
  description: 'Log in to your MindMaze account.',
};

export default function Page() {
  return <LoginPage />;
}
