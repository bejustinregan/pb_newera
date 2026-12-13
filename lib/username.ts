// Supabase Auth memakai email untuk login. Supaya anggota cukup memakai username,
// username diubah menjadi alamat internal. Domain ".invalid" dijamin tidak pernah
// ada di internet, jadi tidak ada email yang bisa terkirim ke orang lain.
const DOMAIN = "@pb-newera.invalid";

// 3-20 huruf kecil/angka, boleh memakai titik, strip, dan garis bawah di tengah
const PATTERN = /^[a-z0-9][a-z0-9._-]{1,18}[a-z0-9]$/;

export const normalizeUsername = (text: string) => text.trim().toLowerCase();

export const isValidUsername = (username: string) =>
  PATTERN.test(username) && !username.includes("..");

export const usernameToEmail = (username: string) => `${username}${DOMAIN}`;

// null = akun lama (Google) yang belum dibuatkan username
export const emailToUsername = (email: string | undefined) =>
  email?.endsWith(DOMAIN) ? email.slice(0, -DOMAIN.length) : null;
