import { ApartmentPersonalizeModal } from './components/ApartmentPersonalizeModal';
import { CareerDashboardModal } from './components/CareerDashboardModal';
import { CharacterCreationModal } from './components/CharacterCreationModal';
import { DialogueBox } from './components/DialogueBox';
import { HudOverlay } from './components/HudOverlay';
import { LevelCompleteModal } from './components/LevelCompleteModal';
import { GameMenuModal } from './components/menus/GameMenuModal';
import { SaveLoadModal } from './components/SaveLoadModal';
import { SleepConfirmModal } from './components/SleepConfirmModal';
import { SmartphoneModal } from './components/SmartphoneModal';
import { VNStage } from './components/vn/VNStage';

export function App() {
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
      <CharacterCreationModal />
    </main>
  );
}

export default App;
