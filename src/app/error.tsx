"use client";

export default function Galat({ reset }: { reset: () => void }) {
  return (
    <main>
      <h1>Halaman belum bisa dimuat</h1>
      <p>Sambungan ke penyimpanan data sedang bermasalah atau sibuk. Coba lagi sebentar lagi.</p>
      <p>Jika baru saja menyimpan, periksa daftarnya dahulu sebelum mengulang.</p>
      <button type="button" onClick={reset}>
        Coba lagi
      </button>
    </main>
  );
}
