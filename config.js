/**
 * ============================================================
 * KONFIGURASI PERSONALISASI (EDIT BAGIAN INI SAJA)
 * ============================================================
 * Kamu cukup mengubah isi di file ini sebelum upload ke GitHub.
 */

window.CONFESSION_CONFIG = {
  // Nama penerima (sudah diisi sesuai permintaan)
  recipientName: "Fourtyia Arteuary",

  // Ganti "[Namamu]" dengan nama atau inisialmu yang akan tampil setelah "Always,"
  // Kosongkan ("") jika ingin berhenti hanya di kata "Always," tanpa nama.
  senderName: "Dear Putra",

  // Opsional: Masukkan nomor WhatsApp kamu dengan format internasional tanpa '+' atau '0'
  // Contoh: "6281234567890"
  // Jika dikosongkan (""), tombol WhatsApp tidak akan muncul (hanya tombol simpan kartu & salin pesan).
  whatsappNumber: "",

  // Label kecil di pojok prangko amplop
  envelopeTag: "A ribbit confession",

  // Isi surat (sudah sesuai persis dengan teks yang kamu berikan)
  letter: {
    greeting: "Hey,",
    part1:
      "We’ve been friends for so long, and somewhere along the way, I fell for you.",
    part2:
      "Honestly, it hurt seeing you with someone else, so I kept quiet and just wished you well.",
    part3:
      "Now that you’re on your own again, I don’t want to hide it anymore.",
    question: "Will you be my girlfriend?",
    closing: "Always,",
  },

  // Label 2 tombol pilihan jawaban (keduanya mengarah ke hasil yang sama: jadian!)
  buttons: {
    yesLabel: "Yes",
    sureLabel: "Sure",
  },

  // Pilihan ide kencan pertama yang bisa dipilih Fourtyia di layar akhir
  dateIdeas: [
    "Coffee & long walk",
    "Dinner together",
    "Night drive",
    "Movie & ice cream",
  ],

  // Pesan rahasia P.S. di halaman akhir setelah dia bilang Yes / Sure
  psNote:
    "I meant every single word. Thank you for letting me finally say this out loud—and for making today my favorite date.",

  // Pengaturan Frog Photobox (hasil fotostrip 9:16 portrait: 1080 x 1920 px)
  photoPrompt: "Frog Photobox · Our Day One Strip",
  photoboxDefaults: {
    layout: "strip3", // Pilihan: "strip3" (3 foto), "strip4" (4 foto), "grid4" (2x2 grid)
    theme: "matcha", // Pilihan: "matcha", "pond", "gingham", "cream", "berry"
    filter: "normal", // Pilihan: "normal", "film", "mint", "warm", "bw"
    stickers: "frogs", // Pilihan: "frogs", "pond", "hearts", "minimal"
    showDate: true,
    showDateIdea: true,
  },

  // Kunci penyimpanan lokal browser supaya tanggal jadian & fotostrip tersimpan di HP Fourtyia
  storageKey: "fourtyia_our_day_one_v2",
};
