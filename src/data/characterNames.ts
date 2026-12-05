import type { PlayerGender } from '../types/player';

export const FEMALE_CHARACTER_NAMES: readonly string[] = [
  'Nadia', 'Alya', 'Raisa', 'Sinta', 'Kirana', 'Dinda', 'Putri', 'Tara', 'Laras', 'Salsa',
  'Nayla', 'Bunga', 'Cinta', 'Dewi', 'Fika', 'Gita', 'Hana', 'Intan', 'Jihan', 'Kartika',
  'Lia', 'Melati', 'Nisa', 'Oktavia', 'Puspita', 'Rani', 'Sari', 'Tiara', 'Ulan', 'Vina',
  'Wulan', 'Yuni', 'Zahra', 'Amel', 'Bella', 'Clara', 'Desi', 'Elsa', 'Fani', 'Grace',
  'Helena', 'Irene', 'Jessica', 'Keisha', 'Luna', 'Maura', 'Naomi', 'Olive', 'Priska', 'Queena',
  'Rania', 'Selena', 'Tasya', 'vania', 'Windi', 'Yola', 'Zelina', 'Adelia', 'Bianca', 'Cantika',
  'Delia', 'Erika', 'Fiona', 'Giselle', 'Hani', 'Indah', 'Jelita', 'Karina', 'Lestari', 'Mawar',
  'Nabila', 'Ocha', 'Paramita', 'Qory', 'Ratna', 'Sekar', 'Tania', 'Utami', 'Vera', 'Widya',
  'Yasmin', 'Zara', 'Arumi', 'Bintang', 'Citra', 'Dian', 'Endah', 'Febri', 'Galuh', 'Hasna',
  'Ika', 'Juwita', 'Kania', 'Laksmi', 'Mega', 'Novi', 'Prita', 'Ririn', 'Shinta', 'Talitha',
].map((n) => n.charAt(0).toUpperCase() + n.slice(1));

export const MALE_CHARACTER_NAMES: readonly string[] = [
  'Bima', 'Raka', 'Dito', 'Fajar', 'Bagas', 'Arya', 'Rizky', 'Dimas', 'Ilham', 'Satria',
  'Aditya', 'Bayu', 'Candra', 'Danu', 'Eko', 'Farhan', 'Galih', 'Hendra', 'Iqbal', 'Jaya',
  'Kevin', 'Lutfi', 'Mahendra', 'Naufal', 'Oka', 'Pandu', 'Qomar', 'Rama', 'Surya', 'Taufik',
  'Umar', 'Vino', 'Wahyu', 'Yoga', 'Zaki', 'Alif', 'Bintang', 'Daffa', 'Erlangga', 'Fikri',
  'Genta', 'Hafiz', 'Indra', 'Jefri', 'Kurnia', 'Leon', 'Malik', 'Nanda', 'Omar', 'Pratama',
  'Rafi', 'Reza', 'Sandi', 'Tegar', 'Ujang', 'Verdi', 'Wira', 'Yuda', 'Zidan', 'Agung',
  'Baskara', 'Damar', 'Evan', 'Fadhil', 'Gilang', 'Haris', 'Irfan', 'Joko', 'Kamal', 'Lukman',
  'Mikael', 'Nizar', 'Oscar', 'Putra', 'Rendra', 'Rian', 'Sigit', 'Tariq', 'Vicky', 'Wisnu',
  'Yusuf', 'Zulfikar', 'Arga', 'Budi', 'Deni', 'Faisal', 'Gani', 'Hilman', 'Ihsan', 'Johan',
  'Kiki', 'Lingga', 'Mirza', 'Nugraha', 'Panji', 'Rayhan', 'Seno', 'Tirta', 'Wawan', 'Yandi',
].map((n) => n.charAt(0).toUpperCase() + n.slice(1));

export function getRandomCharacterName(
  gender: PlayerGender,
  excludeName?: string
): string {
  const pool =
    gender === 'Female' ? FEMALE_CHARACTER_NAMES : MALE_CHARACTER_NAMES;
  const filtered = excludeName
    ? pool.filter((n) => n.toLowerCase() !== excludeName.trim().toLowerCase())
    : pool;
  const source = filtered.length > 0 ? filtered : pool;
  return source[Math.floor(Math.random() * source.length)];
}

export function isPresetCharacterName(name: string): boolean {
  const lower = name.trim().toLowerCase();
  return (
    FEMALE_CHARACTER_NAMES.some((n) => n.toLowerCase() === lower) ||
    MALE_CHARACTER_NAMES.some((n) => n.toLowerCase() === lower)
  );
}
