import { ManagerApp } from './components/ManagerApp';
import { PetCanvas } from './components/PetCanvas';

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const view = params.get('view');

  if (view === 'manager') {
    return <ManagerApp />;
  }

  const slotId = params.get('slot') || 'main';
  return <PetCanvas slotId={slotId} />;
}
