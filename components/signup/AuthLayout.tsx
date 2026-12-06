import type { FormEvent, ReactNode } from 'react';
import Link from 'next/link';
import './signup.css';

// Shared frame for /login and /signup: a rounded white card on the page background, the paper-cut
// illustration inset on the left with rounded corners, and on the right the logo, a centred title and the
// form (underlined fields, a pill button). On phones the picture becomes a short band above the form.
export default function AuthLayout({
  title,
  lead,
  onSubmit,
  children,
  footer,
}: {
  title: string;
  lead: string;
  onSubmit: (e: FormEvent) => void;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <main className="page-signup">
      <div className="su-shell">
        <aside className="su-art">
          <img
            className="su-art-img"
            src="/img/auth-moon-puzzle.jpg"
            alt="Paper-cut illustration of a woman in a blue robe holding a wooden burr puzzle beside a crescent moon, among clouds and stars"
          />
        </aside>

        <section className="su-panel">
          <Link href="/" className="su-back">
            ← Back to home
          </Link>
          <form className="su-card" onSubmit={onSubmit} noValidate>
            <Link href="/" className="su-logo" aria-label="MindMaze home">
              <img src="/media/2a247f25ddc10df30a8d898e98a8509a.png" alt="" className="su-logo-mark" />
              <img src="/media/e909eea4bc807598c43bcab5e40cfb0b.png" alt="" className="su-logo-word" />
            </Link>
            <h1>{title}</h1>
            <p className="su-sub">{lead}</p>
            <div className="su-fields">{children}</div>
            <p className="su-foot">{footer}</p>
          </form>
        </section>
      </div>
    </main>
  );
}
