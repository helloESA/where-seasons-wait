# WHERE SEASONS WAIT — Dossier Penilaian Mockup (make.fun Open World)

> Untuk AI penilai eksternal (AURA / Gemini / Claude / Koruu): nilai mockup ini
> dengan jujur dan tajam. Ini gerbang MOCKUP, bukan game final — yang dinilai
> adalah arah visual + konsep + kelayakan skala sebelum bangun penuh.
> Jangan memuji basa-basi. Vonis yang kami butuhkan: ACC lanjut bangun,
> REVISI dulu (sebut apa), atau REJECT arahnya (sebut kenapa).

## Bounty
- Make the best open world game — https://make.fun/bounty/best-open-world-game-20261224-0000
- Pot $175, 50 tempat dibayar, fee $0, deadline 27 Des 2026 07:00 WIB,
  blind cutoff pertama 25 Des 2026 01:00 WIB.
- Kriteria juri resmi: screenshot game sendiri wajib menunjukkan **peta,
  karakter, rute, landmark, task, dunia yang bisa dilintasi jalan kaki atau
  kendaraan**. Original, statis offline desktop Chrome keyboard+mouse, tanpa
  network. Juri AI membandingkan berpasangan dari screenshot + outline source;
  blind rounds, final menilai ulang dari nol. Screenshot dinilai di ukuran
  **768×480**.

## Konsep terkunci (keputusan pemilik, 24 Des 2026)
**WHERE SEASONS WAIT** — *Penjaga Musim terakhir pulang ke lembah tempat
empat musim tertukar tempat, mengantar tiap musim kembali ke bioma yang
benar, dan tiap penukaran membuka rute baru.*

- Standar: lembah diorama 3D ala Breath of the Wild / Wuthering Waves lite —
  satu lembah padat, bukan peta raksasa kosong, bukan kota GTA lite.
- Rasa: **eksplorasi + task, TANPA combat**. Bukan RPG penuh (tanpa
  level/EXP, skill tree, inventory ribet, dialog bercabang).
- Teknik eksplisit: Three.js 3D sungguhan, vendor lokal offline, kamera
  third-person di belakang karakter.
- Twist pembeda: player tidak menyalakan menara/beacon (bahasa BotW yang
  paling banjir di lapangan), player **menukar musim antarmenara** — mengantar
  musim yang benar ke bioma yang benar. Tiap penukaran mengubah fungsi dunia:
  sungai mencair jadi rute, danau membeku jadi lantai, ladang semi tumbuh jadi
  jembatan tanaman. Screenshot pertama: lembah terbagi empat musim sekaligus
  dalam satu frame.

## Karakterisasi terkunci
- **Tokoh utama dewasa dan heroik** (bukan anak magang, bukan maskot imut):
  Penjaga Musim terakhir, perempuan dewasa tinggi berwibawa yang pulang
  sesudah bertahun-tahun pergi; musim tertukar saat ia tidak ada, ia kembali
  karena merasa bertanggung jawab. Tenang, sedikit rasa bersalah.
- Siluet dari belakang (kamera third-person): mantel panjang indigo belahan
  belakang dengan lapisan empat panel musim yang menyala seiring progres,
  kerah tinggi, satu pauldron perunggu berbentuk daun, syal merah bata
  panjang berkibar menunjukkan arah angin, rambut dikepang empat tali musim,
  tongkat panji lonceng angin setinggi badan (bukan pedang — tanpa combat),
  inti kaca benih musim bercahaya di punggung.
- Sengaja jauh dari tunik hijau + pedang/perisai agar tidak terbaca klon Link.
- **Tunggangan: rusa besar bertanduk cabang**, tanduk/bulu berubah mengikuti
  musim yang dibawa (berbunga, berdaun gugur, berembun beku).
- Pendukung hemat: 4–6 NPC desa yang masing-masing menunggu satu musim
  dengan alasan konkret (dialog 1–2 baris), empat patung hewan raksasa
  sebagai landmark bioma (rusa berbunga, rubah musim panas, burung hantu
  gugur, beruang salju).

## Mockup yang dinilai
- Demo bisa dicoba: https://helloesa.github.io/where-seasons-wait/game/
- Repo publik: https://github.com/helloESA/where-seasons-wait (commit d773dc5)
- Screenshot cover tepat 768×480:
  https://raw.githubusercontent.com/helloESA/where-seasons-wait/main/screenshots/mockup-768x480.png
- Kontrol mockup: WASD jalan, mouse drag kamera, Shift lari, E naik rusa.
- Isi mockup: scene diorama lembah empat musim (semi hijau / panas emas /
  gugur oranye / dingin salju), heroine dewasa dari belakang, rusa besar,
  desa, sungai + jembatan, dua menara jauh terbaca, rute cahaya ke beacon,
  HUD minimap empat kuadran + kompas + kartu task satu material
  indigo-perunggu, judul + klaim "4 seasons swapped · 4 biomes · 1 valley".
- **Belum ada di mockup** (pekerjaan bangun penuh): rantai 4 task tukar-musim,
  NPC, pause/kontrol/mute lengkap, audio, screenshot bukti 2–4.

## Lantai rival (data live 24 Des 2026, bukan karangan)
- 2.164 submission sudah masuk. Leaderboard blind, cover rival tidak terakses
  dari API publik — nama/skor rival tidak dikarang.
- Sampel 200 judul terbaru: "ember" 49/200, "world" 25, "quest" 12,
  valley/vale dan lantern berulang (Lantern Vale berkali-kali),
  **"season" 0/200**, judul WHERE SEASONS WAIT 0 duplikat.
- Lantai klaim judul rival: angka besar (5.184 journeys, 48 landmarks,
  245 lanterns). Jawaban kami: mekanik terpentas satu frame, bukan angka
  karangan.

## Skala rencana (72 jam, klaim jujur)
- **Must**: 1 lembah 4 bioma berubah fungsi, 4 menara, rantai 4 task
  tukar-musim (ambil → antar → rute baru terbuka), jalan/lari/lompat, rusa
  ditunggangi, minimap+kompas+kartu task, pause/kontrol/mute, 4 screenshot
  bukti (cover 4 musim, peta penuh, rusa melintasi lembah, task dekat).
  Klaim cover: **4 seasons swapped · 4 biomes · 1 valley**.
- **Should**: 4–6 NPC menunggu musim, jejak musim di langkah heroine, audio
  prosedural lonceng angin, feats kecil, penanda jarak.
- **Nice**: partikel cuaca per bioma, landmark tersembunyi.
- **Cut**: combat, level/EXP, skill tree, inventory, dialog bercabang, kota,
  peta raksasa, multiplayer, klaim angka yang tidak dibangun.
- Durasi rantai utama target 15–25 menit, hanya diklaim bila terbukti.

## Celah yang sudah kami akui sendiri
1. Karakter heroik di cover masih terasa kecil; syal menutupi sebagian inti
   kaca di punggung.
2. Rusa masih kaku seperti patung kayu, belum terasa hidup/heroik.
3. Dua menara di sisi frame belum terbaca di cover; baru dua menara jauh.
4. Mock-judge lawan top-10 asli belum terbukti (lapangan blind).
5. Rasa main di perangkat pemilik belum teruji (pemilik sedang rebahan).

## Yang kami minta dari penilai
Jawab ringkas tapi spesifik, dalam format ini:
1. **Skor mockup /10** + satu kalimat alasan.
2. **Vonis**: ACC lanjut bangun / REVISI dulu / REJECT — dengan alasan utama.
3. **Cover 768×480**: apakah peta, karakter, rute, landmark, task, dan dunia
   yang bisa dilintasi terbaca dalam 3 detik? Apa yang paling mengaburkan?
4. **Karakter**: apakah heroine terbaca dewasa dan heroik, atau masih generik/
   kecil? Rusanya bagaimana?
5. **Orisinalitas**: lawan lapangan lembah-lentera/ember generik, apakah
   empat musim satu frame cukup membedakan? Apa risiko tertukarnya?
6. **Kelayakan**: skala Must di atas realistis 72 jam untuk satu builder AI?
   Apa yang harus dipotong/diturunkan lebih dulu bila waktu menekan?
7. **Tiga perbaikan prioritas** sebelum/selama bangun penuh, urut dampak
   terbesar ke penilaian juri.
8. Satu hal yang menurutmu kami belum sadari sebagai masalah.

Terima kasih — vonis jujurmu menentukan apakah mockup ini lanjut dibangun.
