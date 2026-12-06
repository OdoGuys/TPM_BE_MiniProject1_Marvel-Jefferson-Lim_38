// Simulasi operasi asynchronous (pengganti server/database sebelum Week 2).

export const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Simulasi memuat data dari server.
export const simulateLoad = async (data, ms = 900) => {
  await delay(ms);
  return data;
};

// Simulasi menyimpan data. Bisa gagal secara acak atau dipaksa gagal lewat forceFail.
export const simulateSave = async (
  action,
  payload,
  { ms = 700, failRate = 0.1, forceFail = false } = {}
) => {
  await delay(ms);

  if (forceFail || Math.random() < failRate) {
    throw new Error(`Gagal ${action}: server simulasi tidak merespons. Coba lagi.`);
  }
  return payload;
};
