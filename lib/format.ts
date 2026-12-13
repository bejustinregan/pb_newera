const TIME_ZONE = "Asia/Jakarta";

// "2026-12-20" → "Minggu, 20 Desember 2026"
export function formatDate(date: string) {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

// "2026-12-20" → "Min, 20 Des 2026"
export function formatDateShort(date: string) {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

// "2026-12" → "Desember 2026"
export function formatMonth(month: string) {
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00:00Z`));
}

// "19:00:00" → "19:00"
export function formatTime(time: string) {
  return time.slice(0, 5);
}

// 120000 → "Rp120.000"
export function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

// "120000", "120.000", atau "Rp 120.000" → 120000. Kosong → 0
export function parseRupiah(text: string) {
  return Number(text.replace(/\D/g, ""));
}

// Tanggal hari ini (WIB) dalam format "YYYY-MM-DD"
export function todayInJakarta() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());
}

// "2026-12-14T11:05:00Z" → "14 Des, 18.05"
export function formatDateTime(timestamp: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  }).format(new Date(timestamp));
}

// Dibulatkan ke atas ke rupiah terdekat supaya total biaya pasti tertutup
export function costPerPerson(totalCost: number, people: number) {
  return Math.ceil(totalCost / people);
}
