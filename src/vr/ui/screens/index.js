// Every screen by name. A screen is (ui, state, props) => draw on ui.panel / board.
import { title } from './title.js';
import { exhibition } from './exhibition.js';
import { career, slots, train } from './career.js';
import { creator, name } from './creator.js';
import { tournament, cup, custom, bracket } from './tournament.js';
import { practice, drillscore, shotcheck } from './practice.js';
import { online, join, lobby, lobbyrules } from './online.js';
import { settings, importsave } from './settings.js';
import { pause, netpause, timeout, box, quarterBreak, gameover } from './match.js';
import { firstrun, height, tutorial } from './intro.js';
import { loading } from './loading.js';

export const SCREENS = {
  title, exhibition, career, slots, train, creator, name, tournament, cup, custom, bracket, practice, drillscore, shotcheck, online, join, lobby, lobbyrules,
  settings, importsave, pause, netpause, timeout, box, break: quarterBreak, gameover, firstrun, height, tutorial, loading,
};
