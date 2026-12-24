// Сборка базы. Новый файл со статьями: положите рядом и допишите строку.
import m26 from './m26.js?v=b948eb85';
import m25 from './m25.js?v=1e265354';
import old from './old.js?v=716ba66b';
import looks from './looks.js?v=9ef7d157';
import slang from './slang.js?v=c88b1b23';
import riddle from './riddle.js?v=234ed54f';
import hist from './hist.js?v=ff7cbb12';
import bio from './bio.js?v=b4572def';
import sci from './sci.js?v=abb2e31d';
import mind from './mind.js?v=6226fdc9';
import cult from './cult.js?v=3f4439bc';
import life from './life.js?v=887fce2d';
import p01 from './p01.js?v=62c0a66d';
import p02 from './p02.js?v=af7e6df1';
import p03 from './p03.js?v=b4b2a64b';
import p04 from './p04.js?v=fbf4a35c';
import p05 from './p05.js?v=4858f1a4';
import p06 from './p06.js?v=b1d6aff5';
import p07 from './p07.js?v=310fd125';
import p08 from './p08.js?v=98a60d6a';
import p09 from './p09.js?v=21cc0745';
import p10 from './p10.js?v=220a15f2';
import p11 from './p11.js?v=1c6c50e3';

export const SUBJ = {"tiktok":"Тикток","slang":"Сленг","looks":"Луксмаксинг","riddle":"Загадки","tech":"Технологии","games":"Игры","hist":"История","bio":"Биология","phys":"Космос и физика","math":"Математика","psy":"Психология","philo":"Философия","lit":"Книги","myth":"Мифы","art":"Искусство","film":"Кино","music":"Музыка","geo":"География","money":"Деньги","sport":"Спорт","food":"Еда"};
export const CARDS = [m26, m25, old, looks, slang, riddle, hist, bio, sci, mind, cult, life, p01, p02, p03, p04, p05, p06, p07, p08, p09, p10, p11].flat();
export const BY = new Map(CARDS.map((c) => [c.i, c]));
