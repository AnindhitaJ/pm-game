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
import rawLevel21 from './level21.json';
import rawLevel22 from './level22.json';
import rawLevel23 from './level23.json';
import rawLevel24 from './level24.json';
import rawLevel25 from './level25.json';
import rawLevel26 from './level26.json';
import rawLevel27 from './level27.json';
import rawLevel28 from './level28.json';
import rawLevel29 from './level29.json';
import rawLevel30 from './level30.json';
import rawLevel31 from './level31.json';
import rawLevel32 from './level32.json';
import rawLevel33 from './level33.json';
import rawLevel34 from './level34.json';
import rawLevel35 from './level35.json';
import rawLevel36 from './level36.json';
import rawLevel37 from './level37.json';
import rawLevel38 from './level38.json';
import rawLevel39 from './level39.json';
import rawLevel40 from './level40.json';
import rawLevel41 from './level41.json';
import rawLevel42 from './level42.json';
import rawLevel43 from './level43.json';
import rawLevel44 from './level44.json';
import rawLevel45 from './level45.json';
import rawLevel46 from './level46.json';
import rawLevel47 from './level47.json';
import rawLevel48 from './level48.json';
import rawLevel49 from './level49.json';
import rawLevel50 from './level50.json';
import type { VNScriptScene } from '../../types/vn';

interface Level01Bundle {
  openingCinematic: VNScriptScene;
  lookAround: VNScriptScene;
  lookAroundNight: VNScriptScene;
  unpackBox: VNScriptScene;
  getSomeRest: VNScriptScene;
}

interface GenderedRouteBundle {
  femaleRoute: VNScriptScene;
  maleRoute: VNScriptScene;
}

const level01 = rawLevel01 as unknown as Level01Bundle;
const level16 = rawLevel16 as unknown as GenderedRouteBundle;
const level26 = rawLevel26 as unknown as GenderedRouteBundle;
const level36 = rawLevel36 as unknown as GenderedRouteBundle;
const level46 = rawLevel46 as unknown as GenderedRouteBundle;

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
  level21_new_horizon: rawLevel21 as VNScriptScene,
  level22_the_competitor: rawLevel22 as VNScriptScene,
  level23_ab_experiment: rawLevel23 as VNScriptScene,
  level24_technical_debt: rawLevel24 as VNScriptScene,
  level25_cross_team_friction: rawLevel25 as VNScriptScene,
  level26_mid_break_female: level26.femaleRoute,
  level26_mid_break_male: level26.maleRoute,
  level27_pricing_dilemma: rawLevel27 as VNScriptScene,
  level28_feature_sunset: rawLevel28 as VNScriptScene,
  level29_stakeholder_pitch: rawLevel29 as VNScriptScene,
  level30_product_lead_trial: rawLevel30 as VNScriptScene,
  level31_squad_lead: rawLevel31 as VNScriptScene,
  level32_big_partnership: rawLevel32 as VNScriptScene,
  level33_burnout_warning: rawLevel33 as VNScriptScene,
  level34_outage_alert: rawLevel34 as VNScriptScene,
  level35_post_mortem: rawLevel35 as VNScriptScene,
  level36_heart_to_heart_female: level36.femaleRoute,
  level36_heart_to_heart_male: level36.maleRoute,
  level37_churn_spike: rawLevel37 as VNScriptScene,
  level38_strategic_pivot: rawLevel38 as VNScriptScene,
  level39_mentors_secret: rawLevel39 as VNScriptScene,
  level40_town_hall: rawLevel40 as VNScriptScene,
  level41_torch_passed: rawLevel41 as VNScriptScene,
  level42_series_a: rawLevel42 as VNScriptScene,
  level43_ethical_crossroads: rawLevel43 as VNScriptScene,
  level44_umkm_summit: rawLevel44 as VNScriptScene,
  level45_code_freeze: rawLevel45 as VNScriptScene,
  level46_arunika_sky_female: level46.femaleRoute,
  level46_arunika_sky_male: level46.maleRoute,
  level47_pitch_rehearsal: rawLevel47 as VNScriptScene,
  level48_big_launch: rawLevel48 as VNScriptScene,
  level49_quiet_morning: rawLevel49 as VNScriptScene,
  level50_your_story: rawLevel50 as VNScriptScene,
};
