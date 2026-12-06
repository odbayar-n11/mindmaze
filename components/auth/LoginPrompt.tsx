'use client';

import { useEffect, useRef, useState } from 'react';
import { getLang } from '@/lib/lang';
import { LOGIN_PROMPT_EVENT, type GatedAction, type LoginPromptDetail } from '@/lib/auth';
import './loginPrompt.css';

const TEXT = {
  en: {
    title: 'Log in to continue',
    line: {
      apply: 'To apply, log in to your MindMaze account first.',
      message: 'To send us a message, log in to your MindMaze account first.',
      workshop: 'To request a workshop, log in to your MindMaze account first.',
      chapter: 'To join a chapter, log in to your MindMaze account first.',
      partner: 'To partner with us, log in to your MindMaze account first.',
    } satisfies Record<GatedAction, string>,
    login: 'Log in',
    later: 'Not now',
    noAccount: 'No account yet?',
    signup: 'Sign up',
  },
  mn: {
    title: 'Үргэлжлүүлэхийн тулд нэвтэрнэ үү',
    line: {
      apply: 'Бүртгүүлэхийн тулд эхлээд MindMaze бүртгэлээрээ нэвтэрнэ үү.',
      message: 'Зурвас илгээхийн тулд эхлээд MindMaze бүртгэлээрээ нэвтэрнэ үү.',
      workshop: 'Сургалт захиалахын тулд эхлээд MindMaze бүртгэлээрээ нэвтэрнэ үү.',
      chapter: 'Салбарт нэгдэхийн тулд эхлээд MindMaze бүртгэлээрээ нэвтэрнэ үү.',
      partner: 'Хамтран ажиллахын тулд эхлээд MindMaze бүртгэлээрээ нэвтэрнэ үү.',
    } satisfies Record<GatedAction, string>,
    login: 'Нэвтрэх',
    later: 'Дараа',
    noAccount: 'Бүртгэлгүй юу?',
    signup: 'Бүртгүүлэх',
  },
};

/**
 * The "log in first" alert. Actions that need an account call requireLogin() (lib/auth.ts), which opens it
 * when nobody is logged in. Its Log in / Sign up links come back to the page the visitor was on.
 */
export default function LoginPrompt() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<(LoginPromptDetail & { lang: 'en' | 'mn' }) | null>(null);

  useEffect(() => {
    const open = (e: Event) => {
      const detail = (e as CustomEvent<LoginPromptDetail>).detail;
      setState({ ...detail, lang: getLang() === 'mn' ? 'mn' : 'en' });
      if (!dialog.current?.open) dialog.current?.showModal();
    };
    window.addEventListener(LOGIN_PROMPT_EVENT, open);
    return () => window.removeEventListener(LOGIN_PROMPT_EVENT, open);
  }, []);

  const close = () => dialog.current?.close();
  const t = TEXT[state?.lang ?? 'en'];
  const q = state ? '?next=' + encodeURIComponent(state.next) : '';

  return (
    <dialog
      ref={dialog}
      className="login-prompt"
      aria-labelledby="login-prompt-title"
      onClick={(e) => e.target === dialog.current && close()} // a click on the backdrop closes it
    >
      <div className="lp-card">
        <span aria-hidden="true" className="lp-icon">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
            <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
          </svg>
        </span>
        <h2 id="login-prompt-title">{t.title}</h2>
        <p>{state ? t.line[state.action] : ''}</p>
        <div className="lp-actions">
          <button type="button" className="lp-later" onClick={close}>
            {t.later}
          </button>
          {/* real links, so the page transition plays; closing first keeps the alert from riding along */}
          <a href={'/login' + q} className="lp-login" onClick={close}>
            {t.login}
          </a>
        </div>
        <p className="lp-foot">
          {t.noAccount}{' '}
          <a href={'/signup' + q} onClick={close}>
            {t.signup}
          </a>
        </p>
      </div>
    </dialog>
  );
}
