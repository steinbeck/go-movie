import { render } from 'preact';
import { getClickSound } from './sound/click.ts';
import { App } from './ui/App.tsx';
import './ui/styles.css';

// Audio darf erst nach einer Berührung starten; jede Berührung entsperrt bzw. weckt den Kontext
const unlockAudio = () => getClickSound().unlock();
window.addEventListener('pointerdown', unlockAudio, { capture: true });
window.addEventListener('keydown', unlockAudio, { capture: true });

render(<App />, document.getElementById('app')!);
