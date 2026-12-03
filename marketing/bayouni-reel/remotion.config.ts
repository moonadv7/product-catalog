import {Config} from '@remotion/cli/config';
// PNG frames, not JPEG: JPEG intermediates dull the colours.
Config.setVideoImageFormat('png');
Config.setChromiumOpenGlRenderer('angle');
Config.setBrowserExecutable('/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell');
