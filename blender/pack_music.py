# Cuts the scene clips for the site out of full songs, using the times in site/music.js, and writes site/audio/scenes/list.json.
# Put the songs in one folder, named after their titles ("Leaving Caladan.mp3", "05 Ripples in the Sand.m4a", ...), then:
#   blender -b --factory-startup -P blender/pack_music.py -- "C:/path/to/songs"
# Some songs are recorded very quietly, or are mostly deep bass that a laptop or phone can hardly play. So each clip is measured the way it is heard on small speakers, and list.json says how much to raise it.
# No scene ends up quieter than FLOOR. A bass-heavy song has its deep bass turned down first, so that it does not boom on headphones (BOOM).
# Blender is used only because it can read and write every common sound format. The original files are not changed.
import bpy, aud, json, os, re, subprocess, sys
import numpy as np
FLOOR, BOOM = -29, -19.5  # decibels: Kiss the Ring on the opening is -26 on small speakers and -20 on full ones
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
folder = sys.argv[sys.argv.index('--') + 1]
out = os.path.join(here, 'site', 'audio', 'scenes')
# a clip runs to the end of its window, or for as long as its film does when that is longer, plus room to fade
cues = json.loads(subprocess.run(['node', '--input-type=module', '-e', """
import {CUES,FILM} from './site/music.js';import {REELS,length} from './site/cinema.js';
const need=Object.fromEntries(Object.entries(CUES).map(([n,c])=>[n,c.end-c.at])),up=(n,s)=>need[n]=Math.max(need[n],s);
for(const f in FILM)if(CUES[FILM[f]])up(FILM[f],length(f));
up('messiah',REELS.gaib.shots.slice(2).reduce((a,s)=>a+s.s,0));
console.log(JSON.stringify(Object.entries(CUES).map(([n,c])=>({n,at:c.at,window:c.end-c.at,vol:c.vol/100,secs:need[n]+4,name:c.name}))))"""],
    cwd=here, capture_output=True, text=True, encoding='utf-8', check=True).stdout)
plain = lambda s: re.sub(r'[^a-z0-9]+', '', s.lower())
songs = [f for f in sorted(os.listdir(folder)) if f.lower().endswith(('.mp3', '.m4a', '.aac', '.flac', '.wav', '.ogg', '.opus'))]
os.makedirs(out, exist_ok=True)
got, missing = {}, []
db = lambda v: 10 * float(np.log10(max(v, 1e-12)))


def bass(f, cut):  # how much of each pitch is left (in power) when everything well below 170 Hz is turned down by `cut` decibels
    return (10 ** (-cut / 10) + (f / 170) ** 4) / (1 + (f / 170) ** 4)


def pitches(d, r):  # how strong each pitch is, on average
    return np.mean([(np.abs(np.fft.rfft(d[k:k + r], axis=0)) ** 2).mean(axis=1) * 2 / r ** 2 for k in range(0, len(d) - r + 1, r)], axis=0)


def small(r):  # what the ear gets from small speakers: A-weighting, and very little under 200 Hz
    f = np.maximum(np.fft.rfftfreq(r, 1 / r), 1)
    a = 12194 ** 2 * f ** 4 / ((f ** 2 + 20.6 ** 2) * np.sqrt((f ** 2 + 107.7 ** 2) * (f ** 2 + 737.9 ** 2)) * (f ** 2 + 12194 ** 2)) * 1.2589
    return a ** 2 / (1 + (200 / f) ** 8)


for c in cues:
    f = next((s for s in songs if plain(c['name']) in plain(os.path.splitext(s)[0])), None)
    if not f:
        missing.append(c['name'])
        continue
    s = aud.Sound.file(os.path.join(folder, f))
    whole = s.length / s.specs[0]
    if whole < c['at'] + 5:
        print(f'SHORT {f}: only {whole:.0f} seconds long, but the clip starts at {c["at"]}')
        missing.append(c['name'])
        continue
    end = min(whole, c['at'] + c['secs'])
    to = os.path.join(out, c['n'] + '.mp3')
    d, rate = s.limit(c['at'], end).data(), int(s.specs[0])
    p, hz = pitches(d[:c['window'] * rate], rate), np.fft.rfftfreq(rate, 1 / rate)
    for cut in (0, 3, 6, 9, 12):  # the least that keeps it from booming
        q = p * bass(hz, cut)
        if db(q.sum()) + max(0, FLOOR - db((q * small(rate)).sum()) - db(c['vol'] ** 2)) + db(c['vol'] ** 2) <= BOOM:
            break
    if cut:
        d = np.fft.irfft(np.fft.rfft(d, axis=0) * np.sqrt(bass(np.fft.rfftfreq(len(d), 1 / rate), cut))[:, None], len(d), axis=0)
        d = (d / max(1, np.abs(d).max() / .98)).astype(np.float32)
    aud.Sound.buffer(np.ascontiguousarray(d), rate).write(to, aud.RATE_44100, aud.CHANNELS_STEREO, aud.FORMAT_S16, aud.CONTAINER_MP3, aud.CODEC_MP3, 128000)
    made = aud.Sound.file(to)
    d, rate = made.data(), int(made.specs[0])
    p = pitches(d[:c['window'] * rate], rate)
    plan = db(c['vol'] ** 2)
    ear = lambda x: db((x * small(rate)).sum()) + plan
    start = pitches(d[:6 * rate], rate)  # the first seconds matter most: that is all a quick visitor hears
    need = FLOOR - ear(p)
    need = max(need, min(FLOOR - 2 - ear(start), BOOM - db(p.sum()) - plan))
    peak = float(abs(d[:int((c['secs'] - 4) * rate)]).max())  # leaving out the spare seconds at the end, which nobody hears
    got[c['n']] = lift = round(max(1, min(10 ** (need / 20), .8 / (peak * c['vol']))), 2)  # never lowered, and never so far that it distorts
    k = db(lift ** 2)
    print(f'CLIP {c["n"]:8} {end - c["at"]:5.1f} s from {c["at"]} s  {os.path.getsize(to) // 1024} KB  bass -{cut}, raised {lift}x: small speakers {ear(p) + k:.1f}, first seconds {ear(start) + k:.1f}, full {db(p.sum()) + plan + k:.1f}, peak {peak * c["vol"] * lift:.2f}  <- {f}')
json.dump(got, open(os.path.join(out, 'list.json'), 'w'))
print(f'DONE {len(got)} of {len(cues)}. Missing: {", ".join(missing) or "none"}')
