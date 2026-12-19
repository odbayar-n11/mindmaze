import { pick, type Lang } from '@/lib/lang';

/** tag: a role label drawn over the poster's own printed label (when the role changed after the poster was made) */
type Person = { ini: string; name: string; role: string; img?: string; poster?: boolean; tag?: string };
type Photo = { img: string; w: string; alt: string };

const flag = (on: boolean) => (on ? 'true' : 'false') as 'true' | 'false';

/** Text and data of the homepage, in English and Mongolian. */
export function homeContent(lang: Lang) {
  const L = pick(lang);

  const t = {
    heroPlace: L('Mongolia', 'Монгол'),
    heroLead: L('MindMaze is a cultural anchor promoting Mongolian cultural heritage and cognitive exercises with traditional puzzle games.', 'MindMaze уламжлалт оньсон тоглоомоор дамжуулан Монголын соёлын өвийг түгээж, хүүхдийн оюун ухааныг хөгжүүлдэг.'),
    learnMore: L('Learn more', 'Дэлгэрэнгүй'),
    playNow: L('Play now', 'Тоглох'),
    comingSoon: L('Coming soon', 'Тун удахгүй'),
    playTitle: L('Puzzle Playground', 'Оньсогын талбай'),
    playLead: L('Try MindMaze puzzles right here on your screen: some to play now, more on the way.', 'MindMaze-ийн оньсогыг дэлгэцэн дээрээ туршаарай: заримыг нь одоо тоглож болно, бусад нь удахгүй.'),
    whyEyebrow: L('What we serve', 'Бидний зорилго'),
    whyA: L('MindMaze was founded to ignite curiosity, sharpen focus, and restore the joy of ', 'MindMaze нь хүүхдийн сониуч занг сэрээж, анхаарлыг нь төвлөрүүлж, '),
    whyHi: L('hands-on play', 'гараараа тоглохын баяр баясгаланг'),
    whyB: L('. We bring educational value to young minds through cultural games that are slowly being forgotten.', ' эргүүлэн авчрах зорилгоор байгуулагдсан. Мартагдаж буй үндэсний тоглоомоор дамжуулан бид хүүхдүүдэд суралцахын үнэ цэнийг мэдрүүлдэг.'),
    storyTitle: L('Why we started', 'Бид яагаад эхэлсэн бэ'),
    storyLead: L('MindMaze began with a simple worry: the wooden puzzles our grandparents solved beside the ger stove were disappearing, and with them a way of thinking that schools rarely teach.', 'MindMaze нэгэн энгийн санаа зовнилоос эхэлсэн: өвөө эмээ маань гэрийн зуухны дэргэд тайлдаг байсан модон оньсогууд алга болж, сургуульд бараг заадаггүй тэр сэтгэлгээ ч хамт мартагдаж байв.'),
    storyQuote: L('Our grandparents taught us to think with our hands. We did not want that to end with our generation.', 'Өвөө эмээ маань биднийг гараараа сэтгэхийг сургасан. Энэ уламжлал манай үед тасрахыг бид хүсээгүй.'),
    storyQuoteBy: L('The MindMaze team', 'MindMaze баг'),
    storyQuoteKicker: L('Why we began', 'Бид яагаад эхэлсэн бэ'),
    storyQuoteLink: L('Our programs', 'Манай хөтөлбөрүүд'),
    impactTitle: L('Impact', 'Үр нөлөө'),
    cardEyebrow: L('How far we’ve come', 'Бидний туулсан зам'),
    openProject: L('Open project ↗', 'Төслийг үзэх ↗'),
    cardHint: L('Hover a highlighted aimag to see its schools', 'Тодруулсан аймаг дээр хулганаа аваачиж сургуулиудыг харна уу'),
    programsEyebrow: L('Our programs', 'Хөтөлбөрүүд'),
    programsLead: L('We bring traditional puzzles into school classrooms — and we are growing aimag by aimag.', 'Бид уламжлалт оньсогыг сургуулийн ангид авчирч, аймаг аймгаар тэлж байна.'),
    teamTitle: L('Meet the team', 'Манай баг'),
    membersLabel: L('Our team', 'Гишүүд'),
    teamLead: L('', ''),
    progA: L('Our', 'Бидний'),
    progB: L('approach', 'арга барил'),
    progLead: L('From educating young children to bridging the educational gap for teenagers, MindMaze serves every age through coding lessons and the freedom to build your own games and ideas. The goal stays the same: spark curiosity, unravel inspiration, and share the true merit of learning.', 'Бага насны хүүхдийг сургахаас эхлээд өсвөр насныхны боловсролын зөрүүг нөхөх хүртэл MindMaze кодлолын хичээл, өөрийн тоглоом, санаагаа бүтээх боломжоор бүх насныханд хүрдэг. Зорилго маань нэг: сониуч занг асааж, урам зориг өгч, суралцахын жинхэнэ үнэ цэнийг хуваалцах.'),
    involvedEyebrow: L('Get involved', 'Нэгдэх'),
    involvedA: L('Bring MindMaze', 'MindMaze-г'),
    involvedB: L('to you', 'танд хүргэе'),
    involvedWhere: L('Across Mongolia', 'Монгол даяар'),
    involvedLead: L('We work with schools across Mongolia, student volunteers and organisations who care about how children learn.', 'Бид Монгол даяарх сургууль, сайн дурын оюутнууд, хүүхдийн боловсролд санаа тавьдаг байгууллагуудтай хамтран ажилладаг.'),
    contactTitle: L('Contact', 'Холбогдох'),
    contactLead: L('Have a question, want to bring MindMaze to your school, or support our work? Write to us — we would love to hear from you.', 'Асуух зүйл байна уу, MindMaze-г сургуульдаа авчрах эсвэл бидний ажлыг дэмжих хүсэлтэй байна уу? Бидэнд бичээрэй — бид таны захидлыг хүлээж байна.'),
    email: L('Email', 'Имэйл'),
    phone: L('Phone', 'Утас'),
    name: L('Name', 'Нэр'),
    message: L('Message', 'Зурвас'),
    send: L('Send message', 'Зурвас илгээх'),
    footer: L('Mongolian heritage, one puzzle at a time.', 'Монголын өв, оньсого бүрээр.')
  };

  // one link per section on this page, named like its heading
  const nav = [
    { href: '#top', label: L('Home', 'Нүүр') },
    { href: '#why', label: L('about', 'Тухай') },
    { href: '#story', label: L('Our story', 'Түүх') },
    { href: '#our-programs', label: L('approach', 'Арга барил') },
    { href: '#impact', label: L('Impact', 'Үр нөлөө') },
    { href: '/research', label: L('Research', 'Судалгаа') },
    { href: '#team', label: L('Team', 'Баг') },
    { href: '#involved', label: L('Get involved', 'Нэгдэх') },
    { href: '#contact', label: L('Contact', 'Холбоо барих') }
  ];
  const vOnce = [
    { img: '/media/6d7b07d19d89ac27c85255c91e38ceb0.jpg', alt: 'Students cup a wooden burr puzzle together in their hands' },
    { img: '/media/57b48f4bb694a7bae51bcc3e2aca0795.jpg', alt: 'A boy assembles a wooden puzzle at his desk' },
    { img: '/media/63e8a5d759c8af8dc32625f94043c96e.jpg', alt: 'Two boys work a wooden cross puzzle together' },
    { img: '/media/ae4e4fb8fe980c71504ad4555a4d2036.jpg', alt: 'Students fit the pieces of a wooden puzzle together' },
    { img: '/media/4504b7a14aa019336758573bdc1f5094.jpg', alt: 'A mentor shows two students a round wooden puzzle' },
    { img: '/media/58082a3be1c62e50173fb9eda497d3a6.jpg', alt: 'Two students hold a wooden star puzzle in their hands' }
  ];
  const vPhotos = vOnce.concat(vOnce);
  const stats = [
    { num: '5', label: L('Aimags', 'Аймаг'), sq: '#E2574C' },
    { num: '12', label: L('Schools', 'Сургууль'), sq: '#F3EFE6' },
    { num: '840+', label: L('Children reached', 'Хамрагдсан хүүхэд'), sq: '#E2574C' }
  ];
  const programs = [
    { n: '01', title: L('Classroom puzzle sessions', 'Ангийн оньсогын хичээл'), text: L('5 aimags · 12 schools · 5000+ children solving traditional puzzles together in class.', '5 аймаг · 12 сургууль · 5000+ хүүхэд ангидаа уламжлалт оньсогыг хамтдаа тайлж байна.'), hasSchools: false, schools: [] as string[] },
    { n: '02', title: L('Our partner schools', 'Хамтрагч сургуулиуд'), text: L('MindMaze puzzle sessions are coming to more schools in Ulaanbaatar, Uvurkhangai, Arkhangai, Khujirt, Kherlen and Erdenet.', 'MindMaze-ийн оньсогын хичээл удахгүй Улаанбаатар, Өвөрхангай, Архангай, Хужирт, Хэрлэн, Эрдэнэтийн олон сургуульд хүрнэ.'), hasSchools: true, schools: [
      L('21st Secondary School, Ulaanbaatar', 'Улаанбаатар хотын 21-р дунд сургууль'),
      L('24th School, Ulaanbaatar', 'Улаанбаатар хотын 24-р сургууль'),
      L('1st School, Uvurkhangai', 'Өвөрхангай аймгийн 1-р сургууль'),
      L('2nd School, Uvurkhangai', 'Өвөрхангай аймгийн 2-р сургууль'),
      L('1st School, Erdenet', 'Эрдэнэт хотын 1-р сургууль'),
      L('1st School, Kherlen sum', 'Хэрлэн сумын 1-р сургууль'),
      L('3rd School, Arkhangai', 'Архангай аймгийн 3-р сургууль'),
      L('1st School, Khujirt', 'Хужирт сумын 1-р сургууль'),
      L('2nd School, Khujirt', 'Хужирт сумын 2-р сургууль'),
      L('47th School, Ulaanbaatar', 'Улаанбаатар хотын 47-р сургууль'),
      L('111th School, Ulaanbaatar', 'Улаанбаатар хотын 111-р сургууль'),
      L('84th School, Ulaanbaatar', 'Улаанбаатар хотын 84-р сургууль')
    ] }
  ];
  // Marquee photos: new 1800px classroom shots + AI-upscaled Figma photos. w = width at 340px height.
  const photos: Photo[] = [
    { img: '/media/6d6535198893d3984dd633bcccbe2994.jpg', w: '453px', alt: 'A boy holds up the wooden puzzle he solved' },
    { img: '/media/705f964d52d3c5a0760ad62c17a3267f.jpg', w: '233px', alt: 'A volunteer shows a smiling girl how to assemble burr pieces' },
    { img: '/media/a0d362b47bb52fabdb96905c3a4ba3a7.jpg', w: '255px', alt: 'Girls lean in together over a small wooden puzzle' },
    { img: '/media/8d4a40df32b25c9c4d6409476af54708.jpg', w: '453px', alt: 'A mentor works through a puzzle with two students' },
    { img: '/media/9a904884f81334bbfd76cc9c89e5635f.jpg', w: '509px', alt: 'A teacher demonstrates a string puzzle to a crowd of students' },
    { img: '/media/381eb04b0622409559863dbdac1e6c2c.jpg', w: '255px', alt: 'Two girls pose with their puzzles in front of class artwork' },
    { img: '/media/91730b2f237ced1326202138e691816c.jpg', w: '453px', alt: 'A full classroom working on puzzles at their desks' },
    { img: '/media/079b6f2d3e5cd41fbe6c1484b8401601.jpg', w: '297px', alt: 'A student and mentor comparing puzzle pieces' },
    { img: '/media/85c3fd420c1caa3b45516b47e39cd448.jpg', w: '453px', alt: 'Students and a volunteer show off their solved puzzles' },
    { img: '/media/2ebafec98b326fe2d4a40f3d9d1adc3d.jpg', w: '453px', alt: 'A girl concentrates on a wooden puzzle at her desk' },
    { img: '/media/bda9831b91fe76d1344edb5a53506107.jpg', w: '526px', alt: 'A girl works a puzzle with a teacher' },
    { img: '/media/ce6530da0884e38bbc26bdab65702082.jpg', w: '255px', alt: 'Three girls solve a puzzle together by the window' },
    { img: '/media/17c1762258e831ff2738fa0e93e67dbf.jpg', w: '453px', alt: 'A classroom during a MindMaze puzzle session' },
    { img: '/media/46a8840470e3be9b8717dd0acb6c07b5.jpg', w: '297px', alt: 'A mentor guiding a student through a puzzle' },
    { img: '/media/6027490db2b03f5cb61fdbb780c304fd.jpg', w: '453px', alt: 'Students and mentors gathered around desks with puzzles' },
    { img: '/media/35c88ac9157b419451e821c9aaeeab6f.jpg', w: '526px', alt: 'Students with puzzles on their desks under a painted space mural' },
    { img: '/media/722120e1f8548aaf91d088f993c5d4bb.jpg', w: '453px', alt: 'A boy shows his puzzle to the camera' },
    { img: '/media/f129ae99795099ee17def44faf8b0be2.jpg', w: '297px', alt: 'Children untangling a bone and string puzzle' },
    { img: '/media/676eafd65dc82ec1c4c4bdb23216aecc.jpg', w: '453px', alt: 'A bright classroom of students solving puzzles' },
    { img: '/media/ff719adf90f9d93ebc2158b853568787.jpg', w: '526px', alt: 'A full classroom raising hands during a session' },
    { img: '/media/1580bff8fbba99918bde3d5b236ec983.jpg', w: '453px', alt: 'Students at their desks working on puzzles' }
  ];
  // the strip is 380px tall; widths scale with it so photos keep their shape
  const STRIP_H = 380;
  const atStrip = (p: Photo): Photo => ({ ...p, w: Math.round((parseInt(p.w, 10) * STRIP_H) / 340) + 'px' });
  const success = photos.concat(photos).map(atStrip);
  // Part 03 cards: gradient background + glow; puz = white puzzles art, code = code screenshot in an editor window
  const progCards = [
    { puz: true, code: false, bg: 'linear-gradient(135deg, #4F0808 0%, #7E0E0E 55%, #A81A15 100%)', glow: 'radial-gradient(55% 75% at 88% 18%, rgba(255,150,120,0.30) 0%, rgba(255,150,120,0) 70%)', fg: '#FFFFFF', sub: 'rgba(255,255,255,0.80)', link: '#F5B9A8', more: '/puzzles', title: L('Traditional puzzle lessons', 'Уламжлалт оньсогын хичээл'), text: L('Hands-on sessions with interlocking wood, string-and-ring puzzles and puzzle locks. Students slow down, test ideas and finish what they start.', 'Модон түгжээ, утас-цагираган оньсого, оньсон цоожтой дадлагын хичээл. Сурагчид яаралгүй бодож, санаагаа туршиж, эхэлсэн зүйлээ дуусгаж сурна.') },
    { puz: false, code: true, bg: 'linear-gradient(135deg, #0D1A2B 0%, #15304A 58%, #1F4566 100%)', glow: 'radial-gradient(55% 75% at 88% 18%, rgba(132,178,226,0.30) 0%, rgba(132,178,226,0) 70%)', fg: '#FFFFFF', sub: 'rgba(255,255,255,0.74)', link: '#8FB4D8', more: '/coding', title: L('Coding classes', 'Кодлолын хичээл'), text: L('For kids who already live online, we turn screen time into making time: break a problem down, try, debug, repeat.', 'Онлайнд өсөж буй хүүхдүүдийн дэлгэцийн цагийг бүтээлийн цаг болгоно: асуудлыг задлах, турших, алдаагаа засах, давтах.') }
  ];
  // poster cards between the cover and Part 01 (sections/Play.tsx): play pages, one live and two still to come
  const playCards = [
    { n: '01', art: 'burr', href: '/puzzles/hologram', title: L('Hologram Puzzle', 'Голограм оньсого'), word: L('hologram', 'голограм'), quote: L('“Pull a wooden burr apart in the air, with nothing but your hands.”', '“Модон оньсогыг агаарт, зөвхөн гараараа салгаарай.”') },
    { n: '02', art: 'riddle', href: '', title: L('Riddles', 'Таавар'), word: L('riddles', 'таавар'), quote: L('“Every good riddle hides its answer in plain sight.”', '“Сайн таавар хариултаа яг нүдний өмнө нуудаг.”') },
    { n: '03', art: 'code', href: '', title: L('Code Puzzles', 'Кодын оньсого'), word: L('codes', 'код'), quote: L('“Crack the code, and the lock opens by itself.”', '“Кодыг тайлбал цоож өөрөө нээгдэнэ.”') },
  ];
  // the three steps of how MindMaze came to be (Part 02)
  const storyBeats = [
    { sq: 'var(--hm-navy)', title: L('The spark', 'Эхлэл'), text: L('Many of us grew up untangling string puzzles and wooden locks at our grandparents’ homes. Years later, we realised how much patience and logic they had quietly taught us.', 'Бидний ихэнх нь өвөө эмээгийндээ утсан оньсого, модон түгжээ тайлж өссөн. Олон жилийн дараа тэдгээр нь бидэнд хичнээн их тэвчээр, логик чимээгүйхэн зааж өгснийг ойлгосон.') },
    { sq: '#8B0F0F', title: L('The gap', 'Цоорхой'), text: L('When we visited classrooms, most children had never held a traditional puzzle. Screens filled their free time, and the old games were fading from everyday life.', 'Ангиудаар ороход ихэнх хүүхэд уламжлалт оньсого гартаа барьж үзээгүй байв. Чөлөөт цагийг нь дэлгэц эзэлж, эртний тоглоомууд өдөр тутмаас алга болж байлаа.') },
    { sq: 'var(--hm-navy)', title: L('Our answer', 'Бидний шийдэл'), text: L('So we started bringing puzzles back into lessons, and paired them with coding, so the same curiosity carries children from wood to screen.', 'Тиймээс бид оньсогыг хичээлд эргүүлэн авчирч, кодлолтой хослуулсан. Ингэснээр нэг л сониуч зан хүүхдийг модноос дэлгэц хүртэл хөтөлнө.') }
  ];
  const involve = [
    { title: L('Schools', 'Сургуулиуд'), text: L('Host a workshop or adapt puzzle lessons into your curriculum.', 'Сургалт зохион байгуулж, оньсогын хичээлийг хөтөлбөртөө оруулаарай.'), points: [L('Workshops for any grade', 'Бүх ангид зориулсан сургалт'), L('Lesson plans for teachers', 'Багш нарт зориулсан хичээлийн төлөвлөгөө')], cta: L('Request a workshop', 'Сургалт захиалах'), sq: '#8B0F0F' },
    { title: L('Students', 'Оюутнууд'), text: L('Start or join a university chapter and lead sessions in local schools.', 'Их сургуульдаа салбар нээж, ойролцоох сургуулиудад хичээл заагаарай.'), points: [L('Training from our team', 'Манай багийн сургалт'), L('Volunteer experience', 'Сайн дурын туршлага')], cta: L('Join a chapter', 'Салбарт нэгдэх'), sq: 'var(--hm-navy)' },
    { title: L('Partners', 'Түншүүд'), text: L('Help us reach more aimags with puzzles, computers and venues.', 'Оньсого, компьютер, байраар дэмжиж, илүү олон аймагт хүрэхэд туслаарай.'), points: [L('Sponsor a school', 'Сургуулийг ивээн тэтгэх'), L('Donate puzzle kits', 'Оньсогын иж бүрдэл хандивлах')], cta: L('Partner with us', 'Хамтран ажиллах'), sq: '#8B0F0F' }
  ];
  const person = (m: Person, i: number) => ({
    ...m,
    hasPhoto: !!m.img,
    noPhoto: !m.img,
    cap: !m.poster,
    bg: ['#072039', '#8B0F0F', '#072039', '#8B0F0F'][i % 4],
  });
  const leads = (
    [
    { ini: 'АӨ', name: L('Anujin Ulziidelger', 'Анужин Өлзийдэлгэр'), role: L('Founder & President, Teacher', 'Үүсгэн байгуулагч, Ерөнхийлөгч, Багш'), img: '/media/anujin-teacher.jpg', poster: true },
    { ini: 'ЭГ', name: L('Erkhem Ganzorig', 'Эрхэм Ганзориг'), role: L('Chief Technology Officer, Teacher', 'Технологийн захирал, Багш'), img: '/media/erkhem-teacher.jpg', poster: true },
    { ini: 'МЧ', name: L('Michid-Erdene Chadraabal', 'Мичид-Эрдэнэ Чадраабал'), role: L('Website Developer, Teacher', 'Вэб хөгжүүлэгч, Багш'), tag: 'Website Developer, Teacher' /* English, like the labels printed on the other posters */, img: '/media/michid-erdene-teacher.jpg', poster: true },
    { ini: 'НО', name: L('Nomu-luun Olonbayar', 'Номуулун Олонбаяр'), role: L('Teacher', 'Багш'), img: '/media/nomuluun-olonbayar.jpg', poster: true }
  ] as Person[]
  ).map(person);
  const members = (
    [
    { ini: 'ДУ', name: L('Dulguun Uuganbaatar', 'Дөлгөөн Ууганбаатар'), role: L('UW Chapter Leader, Teacher', 'UW салбарын ахлагч, Багш'), img: '/media/dulguun-teacher.jpg', poster: true },
    { ini: 'МБ', name: L('Munkhdalai Batbayar', 'Мөнхдалай Батбаяр'), role: L('School Administrator, Teacher', 'Сургуулийн администратор, Багш'), img: '/media/munkhdalai-teacher.jpg', poster: true },
    { ini: 'УГ', name: L('Undram Ganzorig', 'Ундрам Ганзориг'), role: L('School Administrator, Teacher', 'Сургуулийн администратор, Багш'), img: '/media/undram-teacher.jpg', poster: true },
    { ini: 'ОН', name: L('Odbayar Nyambayar', 'Одбаяр Нямбаяр'), role: L('Website Developer, Teacher', 'Вэб хөгжүүлэгч, Багш'), img: '/media/odbayar-nyambayar.png', poster: true }
  ] as Person[]
  ).map(person);
  // Sliding rows repeat the people until each half is wider than a big screen; repeats are hidden from screen readers.
  const loopOf = <T extends object>(arr: T[]) => {
    const k = Math.max(1, Math.ceil(12 / arr.length)); // enough people per half to cover very wide screens
    const half = Array.from({ length: arr.length * k }, (_, i) => ({ ...arr[i % arr.length], hid: flag(i >= arr.length) }));
    return half.concat(half.map((m) => ({ ...m, hid: flag(true) })));
  };
  const membersLoop = loopOf(leads.concat(members)); // one row: lead members first, then the team

  return { t, nav, vPhotos, stats, programs, success, progCards, playCards, storyBeats, involve, membersLoop };
}
