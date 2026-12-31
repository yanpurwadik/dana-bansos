// Tanggal versi diisi otomatis saat aplikasi dibangun (waktu Jakarta, format TTBBHH).
const tanggal = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" })
  .format(new Date())
  .replaceAll("-", "")
  .slice(2);

const config = { env: { TANGGAL_RILIS: tanggal } };
export default config;
