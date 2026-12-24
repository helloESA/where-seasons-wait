# WHERE SEASONS WAIT — Dossier Juri (Versi Revisi, Build Bisa Dimainkan)

Tanggal: 24 Desember 2026 (revisi pulau sore)
Status: revisi pulau selesai, menunggu cek rasa main Esa + ACC sebelum packaging/submit

## Tautan
- Demo main: https://helloesa.github.io/where-seasons-wait/game/
- Repo: https://github.com/helloESA/where-seasons-wait
- Bounty: https://make.fun/bounty/best-open-world-game-20261224-0000
- Screenshot 768×480 dari build asli:
  - 01 World: https://raw.githubusercontent.com/helloESA/where-seasons-wait/main/screenshots/01-world.png
  - 02 Journey: https://raw.githubusercontent.com/helloESA/where-seasons-wait/main/screenshots/02-journey.png
  - 03 Mechanic: https://raw.githubusercontent.com/helloESA/where-seasons-wait/main/screenshots/03-mechanic.png
  - 04 Life: https://raw.githubusercontent.com/helloESA/where-seasons-wait/main/screenshots/04-life.png

## Bounty
Make the best open world game (make.fun). Fee $0, pot $175, 50 tempat dibayar.
Deadline 27 Des 2026 07:00 WIB, blind cutoff pertama 25 Des 2026 01:00 WIB.
Kriteria juri: screenshot game sendiri menunjukkan peta, karakter, rute,
landmark, task, dunia yang bisa dilintasi jalan kaki atau kendaraan.
Statis offline desktop Chrome keyboard+mouse, tanpa network. Dinilai 768×480.
Lapangan saat mockup: 2.164 submission; sampel 200 judul terbaru "ember" 49,
"world" 25, "quest" 12, "season" 0.

## Konsep terkunci
Penjaga Musim terakhir pulang ke lembah tempat empat musim tertukar tempat,
mengantar tiap musim kembali ke bioma yang benar, dan tiap penukaran membuka
rute baru. Eksplorasi + task, tanpa combat. Three.js 3D lokal offline,
kamera third-person. Klaim jujur: 4 season isles swapped · 1 home isle · sail, ride, carry each season home.
Durasi TIDAK diklaim (target desain 15–25 menit belum terbukti dimainkan penuh).

Karakter: perempuan dewasa heroik, mantel panjang indigo panel empat musim,
syal merah bata, tongkat panji lonceng angin, inti kaca benih musim di
punggung. Tunggangan rusa besar bertanduk cabang.

## Yang berubah dari mockup (revisi lima penilai eksternal)
Mockup dinilai Koruu 6,5 · Kaiden 6,8 · Zeno 7,2 · Qwen 7,5 · AURA 8,0 —
empat REVISI dulu, satu ACC lanjut bangun, nol REJECT. Revisi yang dijalankan:

1. **Siklus swap end-to-end terbukti, empat task satu sistem.**
   Bawa Autumn → Winter → Spring → Summer ke menara pertukaran yang benar (F).
   Tiap menara awalnya memegang musim yang salah. Transisi 3,6 detik: gelombang
   cahaya merambat + partikel + lonceng prosedural, overlay musim-salah meleleh,
   lalu rute terbuka via overlay/collision:
   leaf bridge sungai utara, danau membeku jadi jalan es, vine bridge selatan,
   sun-stone ford, sampai banner kemenangan.
2. **Collision/kontrol/progresi.** Sungai dan danau terblokir sebelum rutenya
   terbuka, bisa dilintasi sesudah; tidak tembus rumah/pohon/batu/menara/
   patung; batas lembah terkunci; selesai awal-akhir tanpa softlock di uji
   otomatis. Onboarding kontrol singkat. WASD, Shift lari, Space lompat,
   E naik/turun rusa, F tukar musim/ngobrol, mouse-drag kamera, Esc/P pause,
   M mute.
3. **Cover naik kelas.** Kamera dekat, heroine siluet berat bahu bidang, inti
   kaca besar terlihat (syal digeser samping), rusa hidup (napas, kepala,
   ekor, langkah kaki, tanduk cabang berdaun berubah warna mengikuti musim
   dibawa), HUD kecil kontras tanpa label mockup, klaim satu baris
   "Swap seasons across 4 biomes to open routes".
4. **Landmark tempat-pertukaran per bioma** siluet berbeda: beruang salju,
   burung hantu gugur, rusa berbunga, rubah panas.
5. **Screenshot bukti** World · Journey · Mechanic · Life dari build asli.
6. **Pemangkasan:** NPC 2, audio prosedural hemat, partikel cuaca/feats ditunda.

## Bukti uji
Uji headless otomatis semua lolos: sungai/danau terblokir sebelum, jembatan
terbuka, musim terbawa berurutan, 4 pertukaran berjalan, menang, 4 rute
terbuka, penyeberangan sesudah, danau bisa diinjak sesudah beku, collision
rumah. Nol request eksternal, statis offline, Three.js vendored lokal.

## Celah yang diakui
- Rasa main, framerate, kamera di perangkat pembuat belum teruji manusia.
- Durasi main penuh belum terukur, tidak diklaim.
- Syal masih terbaca zigzag; tanduk rusa masih seperti tongkat bercabang;
  patung beruang terbaca gumpalan abu dari jauh.
- Audio prosedural belum terdengar manusia.
- Mock-judge lawan top-10 lapangan BELUM TERBUKTI (blind round).

## Format vonis yang diminta
1. Skor /10 dan vonis ACC / REVISI / REJECT untuk submit sebelum blind cutoff.
2. Cover 768×480 terbaca 3 detik? Peta, karakter, rute, landmark, task,
   dunia bisa dilintasi — mana yang masih hilang?
3. Karakter + rusa: sudah heroik dewasa dan hidup, atau masih placeholder?
4. Mekanik tukar-musim: sudah terbukti mengubah fungsi dunia, atau masih dekorasi?
5. Tiga perbaikan prioritas sebelum submit, urut dampak.
6. Satu masalah yang belum disadari pembuatnya.


## Revisi besar 24 Des sore (cek rasa main Esa + naskah AURA + misi Koruu)
- Lore Seedglass, opening berlogo (logo hanya di opening), nama Eira / Rowan /
  Hearthvale / Bloomwatch / Sunspire / Goldroot / Frostbell.
- Misi utama empat babak: cari item cerita (Old Orchard Bell, Frostbell Chime,
  First Bloom Seed, Sunseed) lalu antar musim pulang; dialog menara, fragmen
  cerita, ending pulang ke pohon tua Hearthvale yang berbunga lagi.
- Empat misi sampingan NPC per bioma (Mira, Tomas, Fenna, Sanna) kumpulkan
  item, hadiah dunia hidup: jejak lebah, kincir berputar, tangga kebun,
  lentera danau. Sepuluh Memories koleksi berpotongan lore, tidak wajib tamat.
- Map diperluas dan dipadatkan di sepanjang rute, MC diperkecil saat gameplay,
  kamera zoom roda mouse, peta layar penuh buka-tutup M/Tab, dialog NPC
  terbukti muncul, Eira duduk di punggung Rowan, suara ambience prosedural
  per bioma (angin, air, daun, burung, langkah, lonceng), cover dipentaskan
  seakan promosi dari adegan build asli.
- Uji headless end-to-end lolos: opening, dialog NPC, peta, zoom, naik rusa,
  koleksi, satu misi sampingan penuh, empat babak + swap + rute, ending,
  nol error, nol request eksternal.
- Durasi: rantai utama kini lebih panjang dari build pagi (±3–6 menit);
  angka resmi tidak diklaim sebelum dimainkan penuh manusia.


## Revisi pulau (24 Des 2026 sore, atas cek rasa main Esa)
- **Empat pulau musim beda daratan** bentuk tidak beraturan (gugur, dingin,
  semi, panas) terpisah laut, plus Hearthvale pulau pusat. Terrain, bukit,
  cuaca (salju/daun/kelopak/serbuk emas), NPC ber-lore menyebar per pulau.
- **Perahu kendaraan kedua**: naik/turun di dermaga (E), WASD berlayar,
  daratan memblokir perahu; Rowan menyeberang sendiri dan menunggu di
  seberang (keputusan Esa), siul C memanggilnya. Jembatan daun/sulur,
  jalan es, arungan batu matahari terbuka per musim pulang. Lonceng
  dermaga pulau terbuka = perjalanan cepat ke Hearthvale.
- **Peta berkabut**: pulau belum terbuka abu-abu berarsir, sesudah musimnya
  pulang berwarna; peta layar penuh M/Tab kapan saja dengan lokasi terkini
  + arah hadap + penanda menara/dermaga/quest/Memories; minimap pulau.
- **Menu jurnal Q**: Peta, Quest (belum terbuka ??), Memories (??), Lore
  bertahap, Kontrol, Pengaturan (volume musik/suara, sensitivitas kamera,
  kualitas), Simpan/Lanjut/Mulai baru, mode foto H sembunyi HUD.
  Simpan otomatis localStorage, lanjut dari opening.
- **HUD tepi layar**: kompas, kartu quest+objektif, minimap, label wilayah,
  penanda interaksi kontekstual, ikon musim/Memories; tengah bersih.
- **Pose duduk Rowan diperbaiki** (pinggul pelana, paha menekuk, betis sisi
  badan, mantel terbelah) dibuktikan screenshot samping seated-proof.png.
  Tanah flicker dibereskan (bidang kuadran tumpang tindih dibuang, pulau
  mesh sendiri, patch polygon-offset berlapis ketinggian).
- **Musik per wilayah** menggantikan desis derau: semi kalimba+seruling,
  panas senar+perkusi kayu, gugur kalimba jarang, dingin lonceng sunyi,
  sintesis lokal offline meniru sampel yang disetujui Esa.
- Screenshot juri baru: 01 cover promosi (Eira+Rowan+pulau seberang),
  02 peta setengah berwarna setengah abu-abu, 03 duduk Rowan di pantai
  gugur, 04 dialog Fenna + HUD quest di Goldroot.
- Uji headless end-to-end 40 probe true (pulau, laut memblokir jalan,
  perahu berlayar+daratan memblokir+Rowan menunggu seberang, kabut
  abu-abu→warna, menu ??, musik per wilayah, duduk, 4 babak, rute,
  ending, simpan/muat), nol URL eksternal di source game.
- Celah jujur: rasa berlayar/duduk/musik di perangkat Esa belum teruji
  (gerbang manusia berikutnya), durasi tidak diklaim, mock-judge top-10
  BELUM TERBUKTI (blind), belum packaging/submit.
