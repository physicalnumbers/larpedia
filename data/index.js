// Сборка базы. Новый файл со статьями: положите рядом и допишите строку.
import m26 from './m26.js?v=a5131c21';
import m25 from './m25.js?v=1e265354';
import old from './old.js?v=2c65a3e1';
import looks from './looks.js?v=d50b2b53';
import slang from './slang.js?v=7346c263';
import riddle from './riddle.js?v=234ed54f';
import hist from './hist.js?v=ff7cbb12';
import bio from './bio.js?v=b4572def';
import sci from './sci.js?v=caa24590';
import mind from './mind.js?v=945cd6c8';
import cult from './cult.js?v=780b4467';
import life from './life.js?v=0cf982bd';
import p01 from './p01.js?v=7e98b0a5';
import p02 from './p02.js?v=a0cf398a';
import p03 from './p03.js?v=3395aa43';
import p04 from './p04.js?v=44f8e4a7';
import p05 from './p05.js?v=8e16bbae';
import p06 from './p06.js?v=b1d6aff5';
import p07 from './p07.js?v=beddc50c';
import p08 from './p08.js?v=5e4356f0';
import p09 from './p09.js?v=847179f9';
import p10 from './p10.js?v=e15460ee';
import p11 from './p11.js?v=4244c57f';

export const SUBJ = {"tiktok":"Тикток","slang":"Сленг","looks":"Луксмаксинг","riddle":"Загадки","tech":"Технологии","games":"Игры","hist":"История","bio":"Биология","phys":"Космос и физика","math":"Математика","psy":"Психология","philo":"Философия","lit":"Книги","myth":"Мифы","art":"Искусство","film":"Кино","music":"Музыка","geo":"География","money":"Деньги","sport":"Спорт","food":"Еда"};
export const CARDS = [m26, m25, old, looks, slang, riddle, hist, bio, sci, mind, cult, life, p01, p02, p03, p04, p05, p06, p07, p08, p09, p10, p11].flat();
export const BY = new Map(CARDS.map((c) => [c.i, c]));
