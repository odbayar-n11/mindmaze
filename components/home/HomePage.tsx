'use client';

import { Component, type CSSProperties } from 'react';
import { getLang, setLang, type Lang } from '@/lib/lang';
import { MarqueeRow, VerticalLoop } from '@/lib/motion';
import HomeView from './HomeView';
import { homeContent } from './content';
import { animateEye } from './eye';
import { CENTER, LABEL_AT, PROVINCES, REACHED_AIMAGS, SCHOOL_PINS, UB_PICTURE_DOT, geoToMap, projectsByProvince, schoolsByAimag } from './map-data';
import './home.css';
import './home-poppins.css'; // trial: Poppins + centred section heads (delete this line to undo)

type Props = Record<string, never>;
type State = { lang: Lang; hoverProv: string | null };

const flag = (on: boolean) => (on ? 'true' : 'false') as 'true' | 'false';

/** Homepage: language toggle, sliding photo rows, the blinking hero eye and the province map. */
export default class HomePage extends Component<Props, State> {
  state: State = { lang: getLang(), hoverProv: null };

  // photo rows: A = classroom photos (Impact), D = team posters (Team); the About column drifts down
  private rowA = new MarqueeRow(1, 80); // the Impact photo strip: twice the default 40px/s
  private rowD = new MarqueeRow(1);
  private column = new VerticalLoop();
  private stopEye: (() => void) | null = null;
  private hoverTimer: ReturnType<typeof setTimeout> | undefined;
  private provHandlers: Record<string, { enter: () => void; leave: () => void }> = {};

  componentWillUnmount() {
    this.stopEye?.();
    this.rowA.stop();
    this.rowD.stop();
    this.column.stop();
    clearTimeout(this.hoverTimer);
  }

  private setEyeEl = (el: Element | null) => {
    this.stopEye?.();
    this.stopEye = el ? animateEye(el) : null;
  };

  private setLanguage = (lang: Lang) => {
    setLang(lang);
    this.setState({ lang });
  };

  // map hover: a short delay before closing, so moving between neighbouring aimags doesn't flash the card
  private hoverOn = (name: string) => {
    clearTimeout(this.hoverTimer);
    if (this.state.hoverProv !== name) this.setState({ hoverProv: name });
  };
  private hoverOff = () => {
    clearTimeout(this.hoverTimer);
    this.hoverTimer = setTimeout(() => this.setState({ hoverProv: null }), 140);
  };
  private provH(name: string) {
    if (!this.provHandlers[name]) {
      this.provHandlers[name] = { enter: () => this.hoverOn(name), leave: () => this.hoverOff() };
    }
    return this.provHandlers[name];
  }

  private mapVals(lang: Lang) {
    const en = lang === 'en';
    const L = <T,>(e: T, m: T) => (en ? e : m);
    const PROJECTS = projectsByProvince(L);
    const hov = this.state.hoverProv;
    const provinces = PROVINCES.map((p) => {
      const h = this.provH(p.name);
      const projs = PROJECTS[p.name]?.list;
      const on = hov === p.name;
      const at = LABEL_AT[p.name] || [0, 0];
      const hasLabel = !!LABEL_AT[p.name]; // Orkhon and Ulaanbaatar are too small for a name on the map
      return {
        name: p.name, // stable React key: the hovered aimag is moved last (drawn on top) without swapping shapes under the cursor
        d: p.d,
        label: en ? p.name : p.mn,
        hasLabel,
        reached: REACHED_AIMAGS.has(p.name),
        lxPct: (at[0] / 13).toFixed(2),
        lyPct: (at[1] / 6.14).toFixed(2),
        fill: on ? 'rgba(139,15,15,0.16)' : 'rgba(0,0,0,0)',
        stroke: on ? '#8B0F0F' : 'none',
        sw: on ? 3 : 0,
        cursor: projs && REACHED_AIMAGS.has(p.name) ? 'pointer' : 'default',
        enter: h.enter,
        leave: h.leave,
        click: () => {
          if (projs) window.open(projs[0].url, '_blank', 'noopener');
        },
        on,
      };
    }); // fixed order (Orkhon and Ulaanbaatar last, on top of Bulgan and Töv); the hover outline is drawn as its own layer
    const hovP = PROVINCES.find((p) => p.name === hov);
    // hover card for a reached aimag: its name and schools, opened beside the aimag on the side with more room
    const info = hov ? schoolsByAimag(L)[hov] : undefined;
    let cardPos: CSSProperties = {};
    if (hovP && info) {
      const nums = hovP.d.match(/[\d.]+,[\d.]+/g) || [];
      const pts = nums.map((xy) => xy.split(',').map(Number));
      const xs = pts.map((q) => q[0]);
      const ys = pts.map((q) => q[1]);
      const minX = Math.min(...xs), maxX = Math.max(...xs);
      const midY = (Math.min(...ys) + Math.max(...ys)) / 2;
      const yPct = Math.min(78, Math.max(22, (midY / 614) * 100)).toFixed(2);
      cardPos =
        (minX + maxX) / 2 < 650
          ? { left: 'calc(' + ((maxX / 1300) * 100).toFixed(2) + '% + 16px)' }
          : { right: 'calc(' + (100 - (minX / 1300) * 100).toFixed(2) + '% + 16px)' };
      cardPos.top = yPct + '%';
    }
    return {
      provinces,
      ubDot: UB_PICTURE_DOT,
      // one dot per school (12 in all), at its town's real position. Same-town schools are a km or two apart
      // (under one map unit), so they sit almost together; Ulaanbaatar's five spread a little across the city.
      schoolPins: SCHOOL_PINS.flatMap((p) => {
        const [cx, cy] = geoToMap(p.lat, p.lon);
        const n = p.schools.length;
        return p.schools.map((school, k) => {
          const r = n === 1 ? 0 : n === 2 ? 3 : 7;
          const a = n === 2 ? -Math.PI / 4 + k * Math.PI : -Math.PI / 2 + (k * 2 * Math.PI) / n;
          return {
            title: school + ', ' + (en ? p.name : p.mn),
            x: +(cx + r * Math.cos(a)).toFixed(1),
            y: +(cy + r * Math.sin(a)).toFixed(1),
          };
        });
      }),
      showCard: !!info,
      cardRegion: hovP ? (en ? hovP.name : hovP.mn) : '',
      cardSchools: info?.schools ?? [],
      cardImg: info?.img,
      cardImgPos: info?.pos,
      cardPos,
    };
  }

  renderVals() {
    const { lang } = this.state;
    const en = lang === 'en';
    return {
      ...homeContent(lang),
      ...this.mapVals(lang),
      isEn: flag(en),
      isMn: flag(!en),
      setEn: () => this.setLanguage('en'),
      setMn: () => this.setLanguage('mn'),
      setEyeEl: this.setEyeEl,
      setVTrack: this.column.attach,
      vPause: this.column.pause,
      vPlay: this.column.play,
      setTrackA: this.rowA.attach,
      mqPauseA: this.rowA.pause,
      mqPlayA: this.rowA.play,
      mqNextA: this.rowA.next,
      setTrackD: this.rowD.attach,
      mqNextD: this.rowD.next,
    };
  }

  render() {
    return <HomeView v={this.renderVals()} />;
  }
}

export type HomeVals = ReturnType<HomePage['renderVals']>;
