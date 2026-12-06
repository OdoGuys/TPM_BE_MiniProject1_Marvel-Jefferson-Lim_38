// Fungsi-fungsi bantu: tanggal, ID, validasi, dan status penyiraman.

export const generateId = () =>
  `plant-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

const pad = (n) => String(n).padStart(2, '0');

export const toISODate = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const todayISO = () => toISODate(new Date());

const parseISO = (iso) => {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const addDays = (iso, days) => {
  const date = parseISO(iso);
  date.setDate(date.getDate() + days);
  return toISODate(date);
};

export const daysBetween = (fromISO, toISO) =>
  Math.round((parseISO(toISO) - parseISO(fromISO)) / 86_400_000);

export const formatDate = (iso) =>
  parseISO(iso).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

// Hitung kapan tanaman harus disiram lagi dan beri label statusnya.
export const getWateringStatus = ({ lastWatered, interval }) => {
  const dueDate = addDays(lastWatered, interval);
  const diff = daysBetween(todayISO(), dueDate);

  if (diff < 0) return { level: 'late', label: `Telat ${Math.abs(diff)} hari`, dueDate };
  if (diff === 0) return { level: 'due', label: 'Siram hari ini', dueDate };
  return { level: 'ok', label: `${diff} hari lagi`, dueDate };
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Mengembalikan objek { namaField: 'pesan error' }. Kosong berarti valid.
export const validatePlant = (values) => {
  const { name, species, light, interval, height, lastWatered, ownerEmail, notes } = values;
  const errors = {};

  if (!name) errors.name = 'Nama tanaman wajib diisi.';
  else if (name.length < 3) errors.name = 'Nama minimal 3 karakter.';
  else if (name.length > 40) errors.name = 'Nama maksimal 40 karakter.';

  if (!species) errors.species = 'Pilih jenis tanaman.';
  if (!light) errors.light = 'Pilih kebutuhan cahaya.';

  const intervalNum = Number(interval);
  if (interval === '' || Number.isNaN(intervalNum)) errors.interval = 'Isi interval penyiraman.';
  else if (!Number.isInteger(intervalNum) || intervalNum < 1 || intervalNum > 60)
    errors.interval = 'Interval harus bilangan bulat 1 sampai 60 hari.';

  const heightNum = Number(height);
  if (height === '' || Number.isNaN(heightNum)) errors.height = 'Isi tinggi tanaman.';
  else if (heightNum <= 0 || heightNum > 500) errors.height = 'Tinggi harus antara 0,1 dan 500 cm.';

  if (!lastWatered) errors.lastWatered = 'Pilih tanggal terakhir disiram.';
  else if (lastWatered > todayISO()) errors.lastWatered = 'Tanggal tidak boleh di masa depan.';

  if (!ownerEmail) errors.ownerEmail = 'Email wajib diisi.';
  else if (!EMAIL_PATTERN.test(ownerEmail)) errors.ownerEmail = 'Format email tidak valid.';

  if (notes && notes.length > 120) errors.notes = 'Catatan maksimal 120 karakter.';

  return errors;
};

// Ubah nilai mentah form (string) menjadi objek tanaman dengan tipe yang benar.
export const normalizePlant = (values) => ({
  ...values,
  interval: Number(values.interval),
  height: Number(values.height),
});
