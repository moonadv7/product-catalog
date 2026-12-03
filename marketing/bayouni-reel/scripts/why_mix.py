#!/usr/bin/env python3
"""Mix for «ليش بايوني؟»: the music (Hazy After Hours, Mixkit free licence) + a few real foley accents on the beats."""
import subprocess
BEAT = 60 / 65; B = lambda k: k * BEAT
MUSIC, START, DUR = 'raw/music/371.mp3', 22.584, 22.7
SLASH = B(19.5)
cues = [('deep', 0.0, -8), ('low', B(8), -6), ('deep', B(20) + 0.25, -9), ('dagger', SLASH, -4), ('dive', B(18), -12)]
cues += [('air', B(k), -16) for k in (2, 3, 4, 5, 6, 7)]
cues += [('dive', B(k), -11) for k in (10, 12, 14, 16)]
ins, fil = ['-ss', str(START), '-t', str(DUR), '-i', MUSIC], []
fil.append(f'[0:a]aformat=sample_rates=48000:channel_layouts=stereo,afade=t=in:d=0.08,afade=t=out:st={DUR-1.6}:d=1.6,volume=0dB[m]')
for i, (k, t, db) in enumerate(cues, 1):
    ins += ['-i', f'sfx/kit/{k}.wav']
    ms = int(t * 1000)
    fil.append(f'[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={db}dB,adelay={ms}|{ms}[c{i}]')
fil.append('[m]' + ''.join(f'[c{i}]' for i in range(1, len(cues) + 1)) + f'amix=inputs={len(cues)+1}:normalize=0:duration=first,loudnorm=I=-14:TP=-1:LRA=11[o]')
subprocess.run(['ffmpeg', '-y', '-v', 'error', *ins, '-filter_complex', ';'.join(fil), '-map', '[o]', '-ar', '48000', '-t', str(DUR), 'public/why_mix.wav'], check=True)
print('public/why_mix.wav', len(cues), 'cues')
