#!/usr/bin/env python3
"""Siapkan voice over untuk index.html.

Dari take mentah ElevenLabs di vo/takes/ (adegan1.mp3 ... adegan8.mp3 + words.json):
  1. percepat 1,1x tanpa mengubah nada (ffmpeg atempo),
  2. samakan kerasnya ke -17 LUFS dan batasi puncak di -1 dBFS,
  3. tulis ../vo-data.js (audio base64, dimuat index.html),
  4. tulis waktu kata (sudah dibagi 1,1) ke blok VOW di ../index.html.

Jalankan:  python3 vo/build_vo.py      (butuh ffmpeg di PATH)
Penempatan tiap klip di linimasa dan pemetaan waktu animasi diatur di index.html (VOS).
"""
import base64, json, os, re, subprocess, sys, tempfile

RATE = 1.1
TARGET_LUFS = -17.0
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
TAKES = os.path.join(HERE, 'takes')


def lufs(path):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', out)[-1])


def duration(path):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                          '-of', 'csv=p=0', path], text=True))


def main():
    words = json.load(open(os.path.join(TAKES, 'words.json'), encoding='utf-8'))
    clips, vow = [], []
    with tempfile.TemporaryDirectory() as tmp:
        for i in range(1, 9):
            src = os.path.join(TAKES, f'adegan{i}.mp3')
            fast = os.path.join(tmp, f'f{i}.wav')
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-af', f'atempo={RATE}',
                            '-ar', '44100', '-ac', '1', fast], check=True)
            gain = TARGET_LUFS - lufs(fast)
            out = os.path.join(tmp, f'c{i}.mp3')
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', fast, '-af',
                            f'volume={gain:.2f}dB,alimiter=limit=0.89:level=false',
                            '-ar', '44100', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '96k', out], check=True)
            clips.append(base64.b64encode(open(out, 'rb').read()).decode('ascii'))
            ws = [[round(s / RATE, 3), round(e / RATE, 3), w] for w, s, e in words[f'adegan{i}']
                  if not (w.startswith('[') or w.endswith(']'))]
            vow.append(ws)
            print(f'adegan {i}: {duration(out):.2f} s, {len(ws)} kata, gain {gain:+.1f} dB')

    with open(os.path.join(ROOT, 'vo-data.js'), 'w', encoding='ascii') as f:
        f.write('// Voice over Bang Raka: ElevenLabs eleven_v4, suara "Jeffry", dipercepat 1,1x. Dibuat oleh vo/build_vo.py.\n')
        f.write('window.VO_AUDIO=[\n' + ',\n'.join(f'"{c}"' for c in clips) + '];\n')

    html_path = os.path.join(ROOT, 'index.html')
    html = open(html_path, encoding='utf-8').read()
    block = 'const VOW=' + json.dumps(vow, ensure_ascii=False, separators=(',', ':')) + ';'
    new, n = re.subn(r'/\*VOW\*/.*?/\*VOW\*/', lambda m: '/*VOW*/' + block + '/*VOW*/', html, flags=re.S)
    if n != 1:
        sys.exit('Penanda /*VOW*/ ... /*VOW*/ tidak ditemukan di index.html')
    open(html_path, 'w', encoding='utf-8').write(new)
    print('Ditulis: vo-data.js dan blok VOW di index.html')


if __name__ == '__main__':
    main()
