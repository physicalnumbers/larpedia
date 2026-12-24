// Сборка базы. Новый файл со статьями: положите рядом и допишите строку.
import m26 from './m26.js';
import m25 from './m25.js';
import old from './old.js';
import looks from './looks.js';
import slang from './slang.js';
import riddle from './riddle.js';
import hist from './hist.js';
import bio from './bio.js';
import sci from './sci.js';
import mind from './mind.js';
import cult from './cult.js';
import life from './life.js';
import more from './more.js';

export const SUBJ = {"tiktok":"Тикток","slang":"Сленг","looks":"Луксмаксинг","riddle":"Загадки","tech":"Технологии","games":"Игры","hist":"История","bio":"Биология","phys":"Космос и физика","math":"Математика","psy":"Психология","philo":"Философия","lit":"Книги","myth":"Мифы","art":"Искусство","film":"Кино","music":"Музыка","geo":"География","money":"Деньги","sport":"Спорт","food":"Еда"};
export const CARDS = [m26, m25, old, looks, slang, riddle, hist, bio, sci, mind, cult, life, more].flat();
export const BY = new Map(CARDS.map((c) => [c.i, c]));
