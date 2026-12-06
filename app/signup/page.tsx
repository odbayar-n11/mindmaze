import type { Metadata } from 'next';
import SignupPage from '@/components/signup/SignupPage';

export const metadata: Metadata = {
  title: 'Sign up',
  description: 'Create your MindMaze account.',
};

export default function Page() {
  return <SignupPage />;
}
