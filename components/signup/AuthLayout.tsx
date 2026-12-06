import type { FormEvent, ReactNode } from 'react';
import Link from 'next/link';
import './signup.css';

// Shared frame for /login and /signup, in the look of the home cover (components/home/sections/Hero.tsx):
// the watercolor cover with the navy wash, the MindMaze title and red rule on the left, a white form panel on the right.
// On phones the cover becomes a short navy band above the form.
export default function AuthLayout({
  eyebrow,
  title,
  lead,
  onSubmit,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  onSubmit: (e: FormEvent) => void;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <main className="page-signup">
      <aside className="su-art">
        <img
          className="su-art-img"
          src="/media/mindmaze-cover.jpg"
          alt="Watercolor illustration of a girl holding a wooden star burr puzzle to her heart, among yellow flowers and blue waves"
        />
        <div aria-hidden="true" className="su-art-wash" />
        <Link href="/" className="su-logo" aria-label="MindMaze home">
          <img src="/media/2a247f25ddc10df30a8d898e98a8509a.png" alt="" className="su-logo-word" />
          <img src="/media/e909eea4bc807598c43bcab5e40cfb0b.png" alt="" className="su-logo-mark" />
        </Link>
        <div className="su-art-title">
          <p className="su-art-name">MindMaze</p>
          <span aria-hidden="true" className="su-rule" />
          <p className="su-art-lead">Mongolian heritage, one puzzle at a time.</p>
        </div>
      </aside>

      <section className="su-panel">
        <Link href="/" className="su-back">← Back to home</Link>
        <form className="su-card" onSubmit={onSubmit} noValidate>
          <p className="su-eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <span aria-hidden="true" className="su-rule" />
          <p className="su-sub">{lead}</p>
          {children}
          <p className="su-foot">{footer}</p>
        </form>
      </section>
    </main>
  );
}
