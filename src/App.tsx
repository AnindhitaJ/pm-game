import { useEffect } from 'react';
import { ApartmentPersonalizeModal } from './components/ApartmentPersonalizeModal';
import { CareerDashboardModal } from './components/CareerDashboardModal';
import { CharacterCreationModal } from './components/CharacterCreationModal';
import { DialogueBox } from './components/DialogueBox';
import { HudOverlay } from './components/HudOverlay';
import { LevelCompleteModal } from './components/LevelCompleteModal';
import { MysticIntroTrailer } from './components/MysticIntroTrailer';
import { GameMenuModal } from './components/menus/GameMenuModal';
import { EndingModal } from './components/menus/EndingModal';
import { SaveLoadModal } from './components/SaveLoadModal';
import { SleepConfirmModal } from './components/SleepConfirmModal';
import { SmartphoneModal } from './components/SmartphoneModal';
import { VNStage } from './components/vn/VNStage';
import { startFullAssetPreload } from './utils/preloadAssets';

export function App() {
  useEffect(() => {
    startFullAssetPreload();
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#241E30]">
      <VNStage />
      <HudOverlay />
      <DialogueBox />
      <SmartphoneModal />
      <SleepConfirmModal />
      <CareerDashboardModal />
      <SaveLoadModal />
      <ApartmentPersonalizeModal />
      <GameMenuModal />
      <LevelCompleteModal />
      <EndingModal />
      <MysticIntroTrailer />
      <CharacterCreationModal />
    </main>
  );
}

export default App;
