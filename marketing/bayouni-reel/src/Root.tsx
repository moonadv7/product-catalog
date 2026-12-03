import React from 'react';
import {Composition} from 'remotion';
import {Ad} from './Ad';
import {Why, DUR as WHY_DUR} from './Why';
import {Why2, DUR2} from './Why2';
import CFG from './config.json';
import TL from './timeline.json';
import TLS from './timeline_short.json';

const [W, H] = CFG.canvas;
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="AppAd" component={Ad} durationInFrames={Math.round(TL.dur * CFG.fps)} fps={CFG.fps} width={W} height={H} defaultProps={{tl: TL, mix: 'mix.wav'}} />
    <Composition id="AppAdShort" component={Ad} durationInFrames={Math.round(TLS.dur * CFG.fps)} fps={CFG.fps} width={W} height={H} defaultProps={{tl: TLS, mix: 'mix_short.wav'}} />
    <Composition id="WhyBayouni" component={Why} durationInFrames={Math.round(WHY_DUR * 60)} fps={60} width={1080} height={1920} />
    <Composition id="WhyBayouni2" component={Why2} durationInFrames={Math.round(DUR2 * 60)} fps={60} width={1080} height={1920} />
  </>
);
