import rawLevel01 from './level01.json';
import rawLevel02 from './level02.json';
import rawLevel03 from './level03.json';
import rawLevel04 from './level04.json';
import rawLevel05 from './level05.json';
import rawLevel06 from './level06.json';
import rawLevel07 from './level07.json';
import rawLevel08 from './level08.json';
import rawLevel09 from './level09.json';
import rawLevel10 from './level10.json';
import type { VNScriptScene } from '../../types/vn';

interface Level01Bundle {
  openingCinematic: VNScriptScene;
  lookAround: VNScriptScene;
  lookAroundNight: VNScriptScene;
  unpackBox: VNScriptScene;
  getSomeRest: VNScriptScene;
}

const level01 = rawLevel01 as Level01Bundle;

export const VN_SCRIPTS: Record<string, VNScriptScene> = {
  opening_cinematic: level01.openingCinematic,
  l1_look_around: level01.lookAround,
  l1_look_around_night: level01.lookAroundNight,
  l1_unpack_box: level01.unpackBox,
  l1_get_rest: level01.getSomeRest,
  level02_first_day: rawLevel02 as VNScriptScene,
  level03_meet_product: rawLevel03 as VNScriptScene,
  level04_understanding_users: rawLevel04 as VNScriptScene,
  level05_first_request: rawLevel05 as VNScriptScene,
  level06_too_many_ideas: rawLevel06 as VNScriptScene,
  level07_meet_team: rawLevel07 as VNScriptScene,
  level08_first_backlog: rawLevel08 as VNScriptScene,
  level09_small_challenge: rawLevel09 as VNScriptScene,
  level10_first_demo: rawLevel10 as VNScriptScene,
};
