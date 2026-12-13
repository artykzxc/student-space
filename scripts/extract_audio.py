from pathlib import Path
import hashlib
import subprocess

root = Path(__file__).resolve().parent.parent
legacy = root / 'src/legacy.js'
engine = root / 'src/engines/audio.js'
source = legacy.read_text(encoding='utf-8')
expected = 'a843ef74b8a01f3de0fbcecb5fd87681cb3d94b7b812733a1f23476b8583dd3e'
if hashlib.sha256(source.encode()).hexdigest() != expected:
    raise SystemExit('Source differs from reviewed version; no files changed.')
if engine.exists():
    raise SystemExit('Audio module already exists.')
start = source.index('        /* ===== Звук v3:')
end = source.index('        const soundBtn =', start)
block = source[start:end]
# Keep initialization at the original position via a factory.
module = 'export function createAudioEngine(storage) {\n' + block + '''
    return {
        SND_KEY, SND_MODES, sfx, buzz, stopAudio, updateAudioGain,
        quietAudio, getCtx,
        get soundMode() { return soundMode; },
        set soundMode(value) { soundMode = value; },
        get audioVolume() { return audioVolume; },
        set audioVolume(value) { audioVolume = value; },
        get hapticsEnabled() { return hapticsEnabled; },
        set hapticsEnabled(value) { hapticsEnabled = value; },
    };
}
'''
replacement = '''        const audio = createAudioEngine(storage);
        const { SND_KEY, SND_MODES, sfx, buzz, stopAudio,
            updateAudioGain, quietAudio, getCtx } = audio;

'''
# Replace only references in the remaining application, not engine internals.
# Exact reviewed source contains these identifiers only as variable references.
import re
remaining = source[:start] + replacement + source[end:]
remaining = re.sub(r'\b(soundMode|audioVolume|hapticsEnabled)\b', r'audio.\1', remaining)
remaining = 'import { createAudioEngine } from "./engines/audio.js";\n' + remaining
for name, code in [('audio.js', module), ('legacy.js', remaining)]:
    subprocess.run(['node', '--input-type=module', '--check'], input=code, text=True, check=True)
    print('[ OK ] Syntax:', name)
engine.parent.mkdir(parents=True, exist_ok=True)
engine.write_text(module, encoding='utf-8')
legacy.write_text(remaining, encoding='utf-8')
print('[ OK ] Audio engine extracted; original synthesis and settings preserved.')
