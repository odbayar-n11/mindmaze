'use client';

import { useState } from 'react';
import SiteHeader from '../navigation/SiteHeader';
import { getLang, setLang, type Lang } from '@/lib/lang';
import './research.css';

// Research page: the study behind MindMaze, laid out like the paper sections on grit.mn/research.html
// (eyebrow, title, abstract, key numbers, key findings, cite). Header, fonts and colours are the homepage's.
const T = {
  en: {
    nav: [
      { href: '/', label: 'Home' },
      { href: '/puzzles', label: 'Puzzles' },
      { href: '/coding', label: 'Coding' },
      { href: '/research', label: 'Research' },
    ],
    eyebrow: 'Library',
    title: 'Research & articles',
    subtitle: 'What seven weeks of hands-on heritage play did for 114 students, in the city and in the countryside.',
    paperEyebrow: 'The study',
    paperTitle: 'Reviving Mongolian heritage in education through traditional mechanical puzzles',
    meta: 'Youth-led research · MindMaze',
    abstract: [
      'Traditional Mongolian mechanical puzzles are a game Mongolians have played for centuries. They come from the country’s nomadic heritage, where practical problem-solving was vital. Inspired by the need to assemble and take apart gers (yurts) and furniture quickly, they grew into intellectual challenges that test logic, patience and dexterity.',
      'Today these games are on the bridge of extinction, as digital media displaces hands-on play. To save our culture and heritage, and to strengthen cognitive ability, this research tests whether our traditional heritage can support the new generation with better cognition, education and cultural knowledge.',
    ],
    nums: [
      { n: '114', t: 'students from urban and rural schools' },
      { n: '7', t: 'weeks with the traditional puzzles' },
      { n: '2', t: 'groups: puzzle players and a control group' },
    ],
    findingsTitle: 'Key findings',
    findings: [
      'Compared with the control groups, students who played the puzzles showed improved working memory.',
      'They paid better attention in class and showed more persistence.',
      'Teachers’ evaluations noted an increase in students’ average grades and more interaction in class.',
    ],
    whyTitle: 'Why it matters',
    why: 'In Mongolia, rural and urban disparities and nomadic lifestyles hinder access to education. The puzzle games offer a low-cost, culturally grounded and sustainable solution. This paper argues for youth-led initiatives that revive cultural heritage in education and enhance learning outcomes.',
    ctaTitle: 'Try the puzzles yourself',
    ctaText: 'The same kind of games, rebuilt to play on screen.',
    cta: 'Play the puzzles',
    ctaSecond: 'Back to home',
  },
  mn: {
    nav: [
      { href: '/', label: 'Нүүр' },
      { href: '/puzzles', label: 'Оньсого' },
      { href: '/coding', label: 'Кодлол' },
      { href: '/research', label: 'Судалгаа' },
    ],
    eyebrow: 'Номын сан',
    title: 'Судалгаа ба нийтлэл',
    subtitle: 'Долоо хоногийн турш уламжлалт оньсогоор тоглосон хот, хөдөөгийн 114 сурагчид юу өөрчлөгдсөн бэ.',
    paperEyebrow: 'Судалгаа',
    paperTitle: 'Уламжлалт механик оньсогоор дамжуулан Монголын өв соёлыг боловсролд сэргээх нь',
    meta: 'Залуучуудын судалгаа · MindMaze',
    abstract: [
      'Монголын уламжлалт механик оньсого бол монголчуудын олон зуун жил тоглосон уламжлалт, соёлын тоглоом юм. Эдгээр тоглоом нь практик асуудал шийдвэрлэх чадвар амин чухал байсан нүүдэлчин өвөөс үүдэлтэй. Гэр болон тавилгыг хурдан угсарч, буулгах хэрэгцээнээс санаа авч, логик, тэвчээр, самбаа хурууны ур чадварыг сорих оюуны сорилт болон хөгжжээ.',
      'Одоо дижитал медиа гар бие оролцсон тоглоомыг зайлуулснаар эдгээр тоглоом мэдээ мөхөх ирмэгт тулж байна. Соёл, өв уламжлалаа хадгалж, танин мэдэхүйн чадварыг дээшлүүлэхийн тулд энэ судалгаа манай уламжлалт өв шинэ үеийнхэнд танин мэдэхүй, боловсрол, соёлын мэдлэгээ дэмжиж чадах эсэхийг шалгана.',
    ],
    nums: [
      { n: '114', t: 'хот, хөдөөгийн сургуулийн сурагч' },
      { n: '7', t: 'долоо хоног уламжлалт оньсоготой тоглосон' },
      { n: '2', t: 'бүлэг: оньсого тоглогчид ба хяналтын бүлэг' },
    ],
    findingsTitle: 'Гол дүгнэлт',
    findings: [
      'Хяналтын бүлэгтэй харьцуулахад оньсого тоглосон сурагчдын ажлын санах ой сайжирсан.',
      'Тэд хичээл дээр илүү анхаарал хандуулж, илүү тэсвэр хатуужил харуулсан.',
      'Багш нарын үнэлгээнд сурагчдын дундаж дүн өссөн, хичээл дээрх харилцан үйлдэл нэмэгдсэн гэж тэмдэглэсэн.',
    ],
    whyTitle: 'Яагаад чухал вэ',
    why: 'Монгол оронд хот, хөдөөгийн ялгаа болон нүүдэлчин амьдралын хэв маяг боловсролд хүртээмжтэй байхад саад болдог. Оньсого тоглоом нь хямд өртөгтэй, соёлд суурилсан, тогтвортой шийдэл болно. Энэхүү судалгаа нь соёлын өвийг боловсролд сэргээж, сурах үр дүнг сайжруулах залуучуудын санаачилгыг дэмжинэ.',
    ctaTitle: 'Оньсогыг өөрөө туршаарай',
    ctaText: 'Яг ийм төрлийн тоглоомыг дэлгэц дээр тоглохоор бүтээлээ.',
    cta: 'Оньсого тоглох',
    ctaSecond: 'Нүүр хуудас руу',
  },
};

export default function ResearchPage() {
  const [lang, setLangState] = useState<Lang>(getLang());
  const t = T[lang];
  const switchLang = (l: Lang) => {
    setLang(l);
    setLangState(l);
  };

  return (
    <div className="page-research">
      <SiteHeader
        logoHref="/"
        links={t.nav.map((n) => ({ ...n }))}
        isEn={lang === 'en'}
        setEn={() => switchLang('en')}
        setMn={() => switchLang('mn')}
        loginHref="/login"
        loginLabel={lang === 'en' ? 'Log In' : 'Нэвтрэх'}
      />

      <main className="rs-main">
        <section className="rs-hero">
          <p className="rs-eyebrow">{t.eyebrow}</p>
          <h1>{t.title}</h1>
          <p className="rs-subtitle">{t.subtitle}</p>
        </section>

        <section className="rs-paper" id="study">
          <div className="rs-head">
            <p className="rs-eyebrow">{t.paperEyebrow}</p>
            <h2>{t.paperTitle}</h2>
            <p className="rs-meta">{t.meta}</p>
          </div>
          <div className="rs-grid">
            <div className="rs-abstract">
              {t.abstract.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <aside className="rs-side">
              <div className="rs-nums">
                {t.nums.map((x) => (
                  <div key={x.n + x.t}>
                    <b>{x.n}</b>
                    <span>{x.t}</span>
                  </div>
                ))}
              </div>
              <h3>{t.findingsTitle}</h3>
              <ol className="rs-findings">
                {t.findings.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ol>
            </aside>
          </div>
        </section>

        <section className="rs-why">
          <h2>{t.whyTitle}</h2>
          <p>{t.why}</p>
        </section>

        <section className="rs-cta">
          <h2>{t.ctaTitle}</h2>
          <p>{t.ctaText}</p>
          <div className="rs-btns">
            <a className="rs-btn rs-btn-dark" href="/puzzles">
              {t.cta}
            </a>
            <a className="rs-btn rs-btn-outline" href="/">
              {t.ctaSecond}
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
