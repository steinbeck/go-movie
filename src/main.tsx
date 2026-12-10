import { render } from 'preact';
import { registerSW } from 'virtual:pwa-register';
import { getClickSound } from './sound/click.ts';
import { installAudioUnlock } from './sound/unlock.ts';
import { App } from './ui/App.tsx';
import './ui/styles.css';

registerSW({ immediate: true });

// Audio darf erst nach einer Nutzergeste starten; jede Geste entsperrt bzw. weckt den Kontext
installAudioUnlock(window, getClickSound());

render(<App />, document.getElementById('app')!);
