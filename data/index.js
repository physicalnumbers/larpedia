// Сборка базы. Новый файл со статьями: положите рядом и допишите строку.
import m26 from './m26.js?v=9630e943';
import m25 from './m25.js?v=1e265354';
import old from './old.js?v=a1528c9a';
import looks from './looks.js?v=79799dae';
import slang from './slang.js?v=bcd4183a';
import riddle from './riddle.js?v=234ed54f';
import hist from './hist.js?v=ff7cbb12';
import bio from './bio.js?v=b4572def';
import sci from './sci.js?v=928a368f';
import mind from './mind.js?v=945cd6c8';
import cult from './cult.js?v=7ba2ed06';
import life from './life.js?v=90995e0a';
import p01 from './p01.js?v=e2ae87b7';
import p02 from './p02.js?v=8cf2e686';
import p03 from './p03.js?v=83b0897a';
import p04 from './p04.js?v=6e0c162c';
import p05 from './p05.js?v=8e16bbae';
import p06 from './p06.js?v=b1d6aff5';
import p07 from './p07.js?v=beddc50c';
import p08 from './p08.js?v=5e4356f0';
import p09 from './p09.js?v=847179f9';
import p10 from './p10.js?v=717d3c07';

export const SUBJ = {"tiktok":"Тикток","slang":"Сленг","looks":"Луксмаксинг","riddle":"Загадки","tech":"Технологии","games":"Игры","hist":"История","bio":"Биология","phys":"Космос и физика","math":"Математика","psy":"Психология","philo":"Философия","lit":"Книги","myth":"Мифы","art":"Искусство","film":"Кино","music":"Музыка","geo":"География","money":"Деньги","sport":"Спорт","food":"Еда"};
export const CARDS = [m26, m25, old, looks, slang, riddle, hist, bio, sci, mind, cult, life, p01, p02, p03, p04, p05, p06, p07, p08, p09, p10].flat();
export const BY = new Map(CARDS.map((c) => [c.i, c]));
