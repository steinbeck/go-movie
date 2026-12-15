import { render } from 'preact';
import { registerSW } from 'virtual:pwa-register';
import { getClickSound } from './sound/click.ts';
import { installAudioUnlock } from './sound/unlock.ts';
import { App } from './ui/App.tsx';
import './ui/styles.css';

registerSW({ immediate: true });

// audio may only start after a user gesture; every gesture unlocks or wakes the context
installAudioUnlock(window, getClickSound());

render(<App />, document.getElementById('app')!);
