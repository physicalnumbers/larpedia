// Сборка базы. Новый файл со статьями: положите рядом и допишите строку.
import m26 from './m26.js?v=472c434c';
import m25 from './m25.js?v=1e265354';
import old from './old.js?v=24e0809f';
import looks from './looks.js?v=9ef7d157';
import slang from './slang.js?v=ffec4db9';
import riddle from './riddle.js?v=234ed54f';
import hist from './hist.js?v=ff7cbb12';
import bio from './bio.js?v=b4572def';
import sci from './sci.js?v=caa24590';
import mind from './mind.js?v=945cd6c8';
import cult from './cult.js?v=780b4467';
import life from './life.js?v=d45a13df';
import p01 from './p01.js?v=488cf3eb';
import p02 from './p02.js?v=325f3bba';
import p03 from './p03.js?v=aa7628a4';
import p04 from './p04.js?v=d6c04221';
import p05 from './p05.js?v=4858f1a4';
import p06 from './p06.js?v=b1d6aff5';
import p07 from './p07.js?v=310fd125';
import p08 from './p08.js?v=e27127fb';
import p09 from './p09.js?v=847179f9';
import p10 from './p10.js?v=220a15f2';
import p11 from './p11.js?v=9e438f91';

export const SUBJ = {"tiktok":"Тикток","slang":"Сленг","looks":"Луксмаксинг","riddle":"Загадки","tech":"Технологии","games":"Игры","hist":"История","bio":"Биология","phys":"Космос и физика","math":"Математика","psy":"Психология","philo":"Философия","lit":"Книги","myth":"Мифы","art":"Искусство","film":"Кино","music":"Музыка","geo":"География","money":"Деньги","sport":"Спорт","food":"Еда"};
export const CARDS = [m26, m25, old, looks, slang, riddle, hist, bio, sci, mind, cult, life, p01, p02, p03, p04, p05, p06, p07, p08, p09, p10, p11].flat();
export const BY = new Map(CARDS.map((c) => [c.i, c]));
