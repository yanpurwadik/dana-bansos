type Baris = Record<string, unknown>;

const wib = (iso: unknown) => {
  const d = new Date(String(iso));
  return Number.isNaN(d.getTime())
    ? ""
    : new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        dateStyle: "short",
        timeStyle: "medium",
      }).format(d);
};

/**
 * Kolom publik: tanggal, nama, unit, jenis, nilai (dan bulan iuran).
 * Keterangan, waktu input, dan akun penginput hanya bila lengkap (petugas login).
 */
export function susunRincian(
  sumber: "penerimaan" | "pengeluaran",
  data: Baris[],
  pilih: { tahun: string; unit: string; lengkap: boolean },
) {
  const masuk = sumber === "penerimaan";
  const kolomTanggal = masuk ? "tanggal_terima" : "tanggal";
  const judul = ["Tanggal", "Nama", "Unit/Timja", "Jenis"];
  if (masuk) judul.push("Bulan iuran");
  judul.push("Nilai");
  if (pilih.lengkap) judul.push("Keterangan", "Diinput pada (WIB)", "Penginput");

  const baris = data
    .filter((b) => String(b[kolomTanggal]).startsWith(`${pilih.tahun}-`))
    .filter((b) => !pilih.unit || b.unit === pilih.unit)
    .sort((a, b) => String(b[kolomTanggal]).localeCompare(String(a[kolomTanggal])))
    .map((b) => {
      const sel: (string | number)[] = [
        String(b[kolomTanggal]),
        String(masuk ? b.nama : b.nama_penerima),
        String(b.unit),
        String(b.jenis),
      ];
      if (masuk) sel.push(b.bulan_iuran ? `${b.bulan_iuran}/${b.tahun_iuran}` : "");
      sel.push(Number(b.nilai) || 0);
      if (pilih.lengkap) {
        sel.push(String(b.keterangan ?? ""), wib(b.dibuat_pada), String(b.dibuat_oleh ?? ""));
      }
      return { id: String(b.id), sel };
    });
  return { judul, baris };
}

/** CSV untuk Excel. Teks yang menyerupai rumus diberi tanda kutip tunggal. */
export function keCsv(judul: string[], baris: (string | number)[][]) {
  const sel = (v: string | number) => {
    const s = typeof v === "string" && /^[=+\-@\t\r]/.test(v) ? `'${v}` : String(v);
    return `"${s.replace(/"/g, '""')}"`;
  };
  return `\uFEFF${[judul, ...baris].map((b) => b.map(sel).join(";")).join("\r\n")}`;
}
