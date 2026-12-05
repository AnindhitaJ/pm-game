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
import rawLevel11 from './level11.json';
import rawLevel12 from './level12.json';
import rawLevel13 from './level13.json';
import rawLevel14 from './level14.json';
import rawLevel15 from './level15.json';
import rawLevel16 from './level16.json';
import rawLevel17 from './level17.json';
import rawLevel18 from './level18.json';
import rawLevel19 from './level19.json';
import rawLevel20 from './level20.json';
import type { VNScriptScene } from '../../types/vn';

interface Level01Bundle {
  openingCinematic: VNScriptScene;
  lookAround: VNScriptScene;
  lookAroundNight: VNScriptScene;
  unpackBox: VNScriptScene;
  getSomeRest: VNScriptScene;
}

interface Level16Bundle {
  femaleRoute: VNScriptScene;
  maleRoute: VNScriptScene;
}

const level01 = rawLevel01 as Level01Bundle;
const level16 = rawLevel16 as Level16Bundle;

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
  level11_sprint_kickoff: rawLevel11 as VNScriptScene,
  level12_scope_creep: rawLevel12 as VNScriptScene,
  level13_design_vs_tech: rawLevel13 as VNScriptScene,
  level14_silent_bug: rawLevel14 as VNScriptScene,
  level15_data_doesnt_lie: rawLevel15 as VNScriptScene,
  level16_after_hours_female: level16.femaleRoute,
  level16_after_hours_male: level16.maleRoute,
  level17_user_testing: rawLevel17 as VNScriptScene,
  level18_launch_jitters: rawLevel18 as VNScriptScene,
  level19_release_day: rawLevel19 as VNScriptScene,
  level20_retrospective: rawLevel20 as VNScriptScene,
};
