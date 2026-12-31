import { redirect } from "next/navigation";
import { penggunaSaatIni } from "@/lib/auth/pengguna";
import { GantiSandi } from "./GantiSandi";

export default async function Akun() {
  if (!(await penggunaSaatIni())) redirect("/login");
  return (
    <main>
      <h1>Akun</h1>
      <GantiSandi />
    </main>
  );
}
