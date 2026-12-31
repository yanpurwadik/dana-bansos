import { Formulir } from "@/app/admin/pegawai/Formulir";
import { gantiSandi } from "./aksi";

export function GantiSandi() {
  return (
    <section className="palet">
      <h2>Ubah kata sandi saya</h2>
      <Formulir aksi={gantiSandi} tombol="Simpan kata sandi">
        {[
          ["lama", "Kata sandi sekarang", "current-password"],
          ["baru", "Kata sandi baru (minimal 8)", "new-password"],
          ["ulang", "Ulangi kata sandi baru", "new-password"],
        ].map(([nama, label, auto]) => (
          <label key={nama}>
            {label} <input type="password" name={nama} autoComplete={auto} required />
          </label>
        ))}
      </Formulir>
    </section>
  );
}
