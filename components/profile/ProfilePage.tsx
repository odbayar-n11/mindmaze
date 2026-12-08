'use client';

import { useEffect, useState, type FormEvent } from 'react';
import SiteHeader from '../navigation/SiteHeader';
import { changePassword, clearSession, dayKey, getMe, isLoggedIn, updatePhoto, updateProfile, type AuthUser } from '@/lib/auth';
import { getLang, setLang, type Lang } from '@/lib/lang';
import BurrArt from './BurrArt';
import Icon from './icons';
import './profile.css';

// Profile page, laid out as a dashboard: greeting row, then cards for results, day streak, details and security.
// Header, fonts and colours are the home page's. Results stay empty until progress is saved.
const T = {
  en: {
    nav: [
      { href: '/', label: 'Home' },
      { href: '/puzzles', label: 'Puzzles' },
      { href: '/coding', label: 'Coding' },
    ],
    hi: 'Hi,',
    locale: 'en-GB',
    record: 'On record',
    stats: ['Puzzles solved', 'Riddles solved', 'Coding projects'],
    calendar: 'Day streak',
    month: 'Month',
    basics: 'Basics',
    username: 'Username',
    email: 'Email',
    phone: 'Phone',
    linkedin: 'LinkedIn',
    empty: 'Not added',
    addPhoto: 'Change profile photo',
    removePhoto: 'Remove photo',
    badPhoto: 'Could not read that picture. Try a JPG or PNG.',
    edit: 'Edit',
    saveBasics: 'Save',
    security: 'Security',
    securityText: 'Change the password you use to log in.',
    password: 'Change password',
    cancel: 'Cancel',
    current: 'Current password',
    next: 'New password',
    confirm: 'Confirm new password',
    save: 'Update password',
    saving: 'Saving…',
    short: 'Password must be at least 8 characters',
    mismatch: 'Passwords do not match',
    done: 'Password updated',
    loading: 'Loading your profile…',
  },
  mn: {
    nav: [
      { href: '/', label: 'Нүүр' },
      { href: '/puzzles', label: 'Оньсого' },
      { href: '/coding', label: 'Кодлол' },
    ],
    hi: 'Сайн уу,',
    locale: 'mn-MN',
    record: 'Амжилт',
    stats: ['Бодсон оньсого', 'Бодсон таавар', 'Кодын төсөл'],
    calendar: 'Дараалсан өдөр',
    month: 'Сар',
    basics: 'Үндсэн мэдээлэл',
    username: 'Хэрэглэгчийн нэр',
    email: 'Имэйл',
    phone: 'Утас',
    linkedin: 'LinkedIn',
    empty: 'Нэмээгүй',
    addPhoto: 'Профайл зураг солих',
    removePhoto: 'Зураг устгах',
    badPhoto: 'Зургийг уншиж чадсангүй. JPG эсвэл PNG оруулна уу.',
    edit: 'Засах',
    saveBasics: 'Хадгалах',
    security: 'Аюулгүй байдал',
    securityText: 'Нэвтрэхэд ашигладаг нууц үгээ солих.',
    password: 'Нууц үг солих',
    cancel: 'Болих',
    current: 'Одоогийн нууц үг',
    next: 'Шинэ нууц үг',
    confirm: 'Шинэ нууц үгээ давтах',
    save: 'Нууц үг шинэчлэх',
    saving: 'Хадгалж байна…',
    short: 'Нууц үг дор хаяж 8 тэмдэгттэй байх ёстой',
    mismatch: 'Нууц үг таарахгүй байна',
    done: 'Нууц үг шинэчлэгдлээ',
    loading: 'Профайл ачаалж байна…',
  },
} as const;

// centre-crop to a 256px square JPEG, so what gets stored stays small
async function toAvatar(file: File) {
  const img = await createImageBitmap(file);
  const side = Math.min(img.width, img.height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff'; // JPEG has no transparency
  ctx.fillRect(0, 0, 256, 256);
  ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
  return canvas.toDataURL('image/jpeg', 0.85);
}

// a month's dates in weeks starting on Monday; the nulls pad the first week
function monthGrid(first: Date) {
  const year = first.getFullYear();
  const month = first.getMonth();
  const lead = (new Date(year, month, 1).getDay() + 6) % 7;
  const length = new Date(year, month + 1, 0).getDate();
  return [...Array<null>(lead).fill(null), ...Array.from({ length }, (_, i) => i + 1)];
}

export default function ProfilePage() {
  const [lang, setLangState] = useState<Lang>('en');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  // the details being edited; null while the form is closed
  const [basics, setBasics] = useState<Parameters<typeof updateProfile>[0] | null>(null);
  const [basicsError, setBasicsError] = useState('');
  const [basicsSaving, setBasicsSaving] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [photoSaving, setPhotoSaving] = useState(false);
  const [monthsBack, setMonthsBack] = useState(0); // which month the day streak shows
  const t = T[lang];

  const switchLang = (l: Lang) => {
    setLang(l);
    setLangState(l);
  };

  useEffect(() => {
    setLangState(getLang());
    if (!isLoggedIn()) {
      window.location.replace('/login');
      return;
    }
    try {
      const cached = localStorage.getItem('mm_user');
      if (cached) setUser(JSON.parse(cached));
    } catch {}
    getMe()
      .then((r) => {
        setUser(r.user);
        try {
          localStorage.setItem('mm_user', JSON.stringify(r.user));
        } catch {}
      })
      .catch((err) => {
        if (err instanceof Error && err.message === 'SESSION_EXPIRED') {
          clearSession();
          window.location.replace('/login');
        }
      });
  }, []);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setOk('');
    if (form.next.length < 8) return setError(t.short);
    if (form.next !== form.confirm) return setError(t.mismatch);
    setSaving(true);
    try {
      await changePassword({ currentPassword: form.current, newPassword: form.next });
      setOk(t.done);
      setForm({ current: '', next: '', confirm: '' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    }
    setSaving(false);
  };

  const savePhoto = async (photo: string) => {
    setPhotoError('');
    setPhotoSaving(true);
    try {
      const r = await updatePhoto(photo);
      setUser(r.user);
      try {
        localStorage.setItem('mm_user', JSON.stringify(r.user));
      } catch {}
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Something went wrong');
    }
    setPhotoSaving(false);
  };

  const pickPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // so the same file can be picked again
    if (!file) return;
    let photo: string;
    try {
      photo = await toAvatar(file);
    } catch {
      return setPhotoError(t.badPhoto);
    }
    await savePhoto(photo);
  };

  const toggleBasics = () => {
    setBasics(
      basics || !user
        ? null
        : { username: user.username, email: user.email, phone: user.phone ?? '', linkedin: user.linkedin ?? '', currentPassword: '' },
    );
    setBasicsError('');
  };

  const saveBasics = async (e: FormEvent) => {
    e.preventDefault();
    if (!basics) return;
    setBasicsError('');
    setBasicsSaving(true);
    try {
      const r = await updateProfile(basics);
      setUser(r.user);
      try {
        localStorage.setItem('mm_user', JSON.stringify(r.user));
      } catch {}
      setBasics(null);
    } catch (err) {
      setBasicsError(err instanceof Error ? err.message : 'Something went wrong');
    }
    setBasicsSaving(false);
  };

  const toggleEditing = () => {
    setEditing((v) => !v);
    setForm({ current: '', next: '', confirm: '' });
    setError('');
    setOk('');
  };

  const today = new Date();
  const monthStart = (back: number) => new Date(today.getFullYear(), today.getMonth() - back, 1);
  const shown = monthStart(monthsBack);
  const monthName = (d: Date) => d.toLocaleDateString(t.locale, { month: 'long', year: 'numeric' });

  return (
    <div className="page-profile">
      <SiteHeader
        logoHref="/"
        links={t.nav.map((n) => ({ ...n }))}
        isEn={lang === 'en'}
        setEn={() => switchLang('en')}
        setMn={() => switchLang('mn')}
        loginHref="/login"
        loginLabel="Log In"
      />

      <main className="pf-main">
        {!user ? (
          <p className="pf-note">{t.loading}</p>
        ) : (
          <>
            <header className="pf-hero">
              <div className="pf-avatar">
                <div className="pf-portrait">
                  {user.photo ? (
                    <img src={user.photo} alt="" />
                  ) : (
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="8" r="4" />
                        <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
                      </svg>
                  )}
                </div>
                <label className="pf-add" title={t.addPhoto}>
                  <span aria-hidden="true">+</span>
                  <input type="file" accept="image/*" aria-label={t.addPhoto} onChange={pickPhoto} disabled={photoSaving} />
                </label>
              </div>
              <div className="pf-greet">
                <p className="pf-date">
                  <Icon name="calendar" />
                  {today.toLocaleDateString(t.locale, { weekday: 'long', day: 'numeric', month: 'long' })}
                </p>
                <h1>
                  {t.hi} {user.username}
                </h1>
              </div>
              <div className="pf-actions">
                {user.photo && (
                  <button type="button" className="pf-pill" onClick={() => savePhoto('')} disabled={photoSaving}>
                    <Icon name="image" />
                    {t.removePhoto}
                  </button>
                )}
              </div>
              {photoError && <p className="pf-msg pf-error" role="alert">{photoError}</p>}
            </header>

            <div className="pf-row pf-overview">
              <section className="pf-card pf-record">
                <BurrArt />
                <div className="pf-head">
                  <h2>
                    <Icon name="chart" />
                    {t.record}
                  </h2>
                </div>
                <ul className="pf-list">
                  {t.stats.map((label, i) => (
                    <li key={label}>
                      <span className="pf-tile">
                        <Icon name={(['puzzle', 'dice', 'code'] as const)[i]} />
                      </span>
                      <span>{label}</span>
                      <span>—</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="pf-card">
                <div className="pf-head">
                  <h2>
                    <Icon name="calendar" />
                    {t.calendar}
                  </h2>
                  <span className="pf-pill pf-month">
                    <Icon name="flame" />
                    <select aria-label={t.month} value={monthsBack} onChange={(e) => setMonthsBack(Number(e.target.value))}>
                      {Array.from({ length: 12 }, (_, back) => (
                        <option key={back} value={back}>
                          {monthName(monthStart(back))}
                        </option>
                      ))}
                    </select>
                  </span>
                </div>
                <div className="pf-calendar">
                  {/* 1 January 2024 was a Monday */}
                  {Array.from({ length: 7 }, (_, i) => (
                    <span key={`w${i}`} className="pf-weekday">
                      {new Date(2024, 0, 1 + i).toLocaleDateString(t.locale, { weekday: 'short' })}
                    </span>
                  ))}
                  {monthGrid(shown).map((day, i) => {
                    if (!day) return <span key={i} />;
                    const played = user.activeDays?.includes(dayKey(new Date(shown.getFullYear(), shown.getMonth(), day)));
                    const isToday = monthsBack === 0 && day === today.getDate();
                    return (
                      <span key={i} className={[played && 'pf-played', isToday && 'pf-today'].filter(Boolean).join(' ') || undefined} aria-current={isToday ? 'date' : undefined}>
                        {day}
                      </span>
                    );
                  })}
                </div>
              </section>
            </div>

            <div className="pf-row pf-account">
              <section className="pf-card">
                <div className="pf-head">
                  <h2>
                    <Icon name="user" />
                    {t.basics}
                  </h2>
                  <button type="button" className="pf-pill" onClick={toggleBasics} aria-expanded={!!basics}>
                    <Icon name="pencil" />
                    {basics ? t.cancel : t.edit}
                  </button>
                </div>
                {!basics && (
                  <dl>
                    <dt>
                      <Icon name="user" />
                      {t.username}
                    </dt>
                    <dd>{user.username}</dd>
                    <dt>
                      <Icon name="mail" />
                      {t.email}
                    </dt>
                    <dd>{user.email}</dd>
                    <dt>
                      <Icon name="phone" />
                      {t.phone}
                    </dt>
                    <dd>{user.phone || t.empty}</dd>
                    <dt>
                      <Icon name="link" />
                      {t.linkedin}
                    </dt>
                    <dd>
                      {user.linkedin ? (
                        <a className="pf-link" href={user.linkedin} target="_blank" rel="noopener noreferrer">
                          {user.linkedin.replace('https://www.', '')}
                        </a>
                      ) : (
                        t.empty
                      )}
                    </dd>
                  </dl>
                )}
                {basics && (
                  <form className="pf-form" onSubmit={saveBasics} noValidate>
                    <label>
                      {t.username}
                      <input value={basics.username} onChange={(e) => setBasics({ ...basics, username: e.target.value })} autoComplete="username" maxLength={40} />
                    </label>
                    <label>
                      {t.email}
                      <input type="email" value={basics.email} onChange={(e) => setBasics({ ...basics, email: e.target.value })} autoComplete="email" />
                    </label>
                    {basics.email.trim().toLowerCase() !== user.email && (
                      <label>
                        {t.current}
                        <input type="password" value={basics.currentPassword} onChange={(e) => setBasics({ ...basics, currentPassword: e.target.value })} autoComplete="current-password" />
                      </label>
                    )}
                    <label>
                      {t.phone}
                      <input type="tel" value={basics.phone} onChange={(e) => setBasics({ ...basics, phone: e.target.value })} autoComplete="tel" />
                    </label>
                    <label>
                      {t.linkedin}
                      <input type="url" value={basics.linkedin} onChange={(e) => setBasics({ ...basics, linkedin: e.target.value })} placeholder="linkedin.com/in/your-name" />
                    </label>
                    {basicsError && <p className="pf-msg pf-error" role="alert">{basicsError}</p>}
                    <button type="submit" className="pf-save" disabled={basicsSaving}>
                      {basicsSaving ? t.saving : t.saveBasics}
                    </button>
                  </form>
                )}
              </section>

              <section className="pf-card pf-security">
                <Icon name="shield" className="pf-watermark" />
                <div className="pf-head">
                  <h2>
                    <Icon name="shield" />
                    {t.security}
                  </h2>
                  <button type="button" className="pf-pill" onClick={toggleEditing} aria-expanded={editing}>
                    <Icon name="lock" />
                    {editing ? t.cancel : t.password}
                  </button>
                </div>
                <p className="pf-note">
                  <Icon name="lock" />
                  {t.securityText}
                </p>
                {editing && (
                  <form className="pf-form" onSubmit={onSubmit} noValidate>
                    <label>
                      {t.current}
                      <input type="password" value={form.current} onChange={set('current')} autoComplete="current-password" required />
                    </label>
                    <label>
                      {t.next}
                      <input type="password" value={form.next} onChange={set('next')} autoComplete="new-password" required />
                    </label>
                    <label>
                      {t.confirm}
                      <input type="password" value={form.confirm} onChange={set('confirm')} autoComplete="new-password" required />
                    </label>
                    {error && <p className="pf-msg pf-error" role="alert">{error}</p>}
                    {ok && <p className="pf-msg pf-ok" role="status">{ok}</p>}
                    <button type="submit" className="pf-save" disabled={saving}>
                      {saving ? t.saving : t.save}
                    </button>
                  </form>
                )}
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
