import { render } from 'preact';
import { registerSW } from 'virtual:pwa-register';
import { getClickSound } from './sound/click.ts';
import { App } from './ui/App.tsx';
import './ui/styles.css';

registerSW({ immediate: true });

// Audio darf erst nach einer Berührung starten; jede Berührung entsperrt bzw. weckt den Kontext
const unlockAudio = () => getClickSound().unlock();
window.addEventListener('pointerdown', unlockAudio, { capture: true });
window.addEventListener('keydown', unlockAudio, { capture: true });

render(<App />, document.getElementById('app')!);
