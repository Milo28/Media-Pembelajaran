# Sehari Jadi Damkar — animasi 2D dengan voice over

Animasi vertikal 9:16 (1080 × 1920, 24 fps, ±1 menit 9 detik) yang dibuat dari dokumen *Contoh Produksi Animasi 2D: Sehari Jadi Petugas Damkar*. Delapan adegan, teks layar, palet warna, dan gerak motion graphic mengikuti naskah dan storyboard di dokumen itu. Narasi Bang Raka diisi suara AI dari ElevenLabs.

| File | Isi |
|---|---|
| `index.html` | Pemutar animasi. Buka di browser: putar/jeda, geser linimasa, lompat ke tiap adegan, nyalakan subtitle, suara, dan zona aman TikTok. |
| `vo-data.js` | Rekaman voice over yang dimuat `index.html` (8 klip, base64). Simpan satu folder dengan `index.html`. |
| `sehari-jadi-damkar.mp4` | Hasil render siap unggah: voice over, subtitle, musik, dan efek suara. |
| `voice-over.mp3` | Hanya suara Bang Raka, sudah di posisi yang sama dengan video, untuk disunting di aplikasi lain. |
| `render.js` | Skrip untuk merender ulang MP4 dan `voice-over.mp3` dari `index.html`. |
| `vo/` | Take mentah ElevenLabs, waktu tiap kata (`takes/words.json`), dan `build_vo.py` yang menyiapkan `vo-data.js`. |

## Voice over

- Dibuat di ElevenLabs paket gratis: model `eleven_v4`, suara **Jeffry** (netral, santai), dengan tag gaya seperti `[chuckles]`, `[dramatically]`, `[serious]`, dan `[tired]`. Tiap adegan dibuat dua take (adegan 7 satu), lalu dipilih satu. Semuanya memakai sekitar 1.900 dari 10.000 kredit bulanan paket gratis.
- Tiap klip dipercepat 1,1× tanpa mengubah nada dan disamakan kerasnya. Dengan tempo bicara wajar, narasi naskah butuh sekitar 67 detik (adegan 1 saja 6,5 detik, padahal jatahnya 4 detik), jadi video sekarang 1:09, bukan 60 detik.
- Supaya gambar tetap pas dengan suara, animasi diregangkan atau dipadatkan per adegan di antara titik jangkar (`VOS` di `index.html`). Contohnya, "Ternyata..." jatuh tepat di bunyi piringan tergores, dan "113" muncul saat kata itu diucapkan. Teks layar yang menyebut kata tertentu (jepit, angkat, galon, maks. 50 m, ular, tawon, cincin, 113) muncul di kata itu.
- Subtitle dan gerak mulut Bang Raka di adegan 8 mengikuti waktu tiap kata dari ElevenLabs. Musik dan efek suara otomatis turun saat Bang Raka bicara. Kerasnya hasil akhir dinormalkan ke sekitar −16 LUFS, dengan puncak di bawah −1 dBFS.

**Syarat paket gratis ElevenLabs:** hasilnya hanya untuk penggunaan non-komersial dan wajib mencantumkan atribusi. Tulis misalnya "Suara: ElevenLabs (elevenlabs.io)" di keterangan unggahan. Untuk penggunaan komersial, perlu paket berbayar.

**Periksa sebelum unggah:** angka "113" ditulis sebagai digit di naskah VO, jadi bisa terbaca "seratus tiga belas", bukan "satu-satu-tiga". Kalau perlu diganti, buat ulang take adegan 8 dengan teks "Telepon satu-satu-tiga."

## Render ulang

Butuh Node.js, paket `playwright` dengan Chromium, dan `ffmpeg`.

```bash
node render.js                    # sehari-jadi-damkar.mp4
node render.js --tanpa-subtitle   # versi tanpa subtitle, untuk caption sendiri
node render.js --voice-over       # voice-over.mp3
```

## Mengganti atau menyunting voice over

1. Taruh take baru di `vo/takes/adeganN.mp3`, dan perbarui waktu katanya di `vo/takes/words.json` (ElevenLabs memberikan waktu per kata).
2. Jalankan `python3 vo/build_vo.py`. Skrip ini menulis `vo-data.js` dan blok `VOW` di `index.html`.
3. Kalau panjang klip berubah, sesuaikan `end` dan titik jangkar `k` adegan itu di `VOS`, lalu render ulang.

Untuk mengubah gambar, sunting fungsi `s1` sampai `s8` di `index.html` (waktu di dalamnya adalah waktu animasi, sebelum diregangkan). Efek suara ada di daftar `cue(...)`, musik di `band(...)`.
