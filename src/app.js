// Titik masuk aplikasi: menghubungkan state, utils, dan UI.

import {
  getPlants,
  findPlantById,
  addPlant,
  updatePlant,
  deletePlant,
  filterPlants,
  getSummary,
} from './data/state.js';
import { validatePlant, normalizePlant, todayISO } from './utils/helpers.js';
import { simulateLoad, simulateSave } from './utils/asyncSim.js';
import {
  readForm,
  clearErrors,
  showFieldErrors,
  fillForm,
  setFormMode,
  setSaving,
  showStatus,
  hideStatus,
  renderSummary,
  renderLoading,
  renderPlantTable,
} from './ui/render.js';

const form = document.querySelector('#plant-form');
const cancelBtn = document.querySelector('#cancel-btn');
const searchInput = document.querySelector('#search');
const filterSelect = document.querySelector('#filter-species');
const simulateErrorBox = document.querySelector('#simulate-error');

let editingId = null;
let busy = false;

const saveOptions = () => ({ forceFail: simulateErrorBox.checked });

const refresh = () => {
  const plants = filterPlants({ keyword: searchInput.value, species: filterSelect.value });
  renderPlantTable(plants, { onEdit: startEdit, onDelete: handleDelete, onWater: handleWater });
  renderSummary(getSummary());
};

const resetForm = () => {
  form.reset();
  clearErrors(form);
  editingId = null;
  setFormMode(false);
  form.elements.lastWatered.max = todayISO();
};

function startEdit(id) {
  const plant = findPlantById(id);
  if (!plant) return;

  editingId = id;
  clearErrors(form);
  fillForm(form, plant);
  setFormMode(true);
  form.elements.name.focus();
  hideStatus();
}

async function handleDelete(id) {
  if (busy) return;
  const plant = findPlantById(id);
  if (!plant || !window.confirm(`Hapus "${plant.name}" dari koleksi?`)) return;

  busy = true;
  showStatus('Menghapus tanaman...', 'info');
  try {
    await simulateSave('menghapus tanaman', id, saveOptions());
    deletePlant(id);
    if (editingId === id) resetForm();
    refresh();
    showStatus(`"${plant.name}" sudah dihapus.`, 'success');
  } catch (error) {
    showStatus(error.message, 'error');
  } finally {
    busy = false;
  }
}

async function handleWater(id) {
  if (busy) return;
  const plant = findPlantById(id);
  if (!plant) return;

  busy = true;
  showStatus(`Mencatat penyiraman ${plant.name}...`, 'info');
  try {
    await simulateSave('mencatat penyiraman', id, saveOptions());
    updatePlant(id, { lastWatered: todayISO() });
    refresh();
    showStatus(`${plant.name} sudah disiram hari ini.`, 'success');
  } catch (error) {
    showStatus(error.message, 'error');
  } finally {
    busy = false;
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (busy) return;

  const values = readForm(form);
  const errors = validatePlant(values);

  if (Object.keys(errors).length > 0) {
    showFieldErrors(form, errors);
    showStatus('Periksa kembali isian form.', 'error');
    return;
  }

  clearErrors(form);
  const data = normalizePlant(values);
  const isEditing = editingId !== null;

  busy = true;
  setSaving(true);
  showStatus('Menyimpan data...', 'info');

  try {
    await simulateSave(isEditing ? 'mengubah tanaman' : 'menambah tanaman', data, saveOptions());

    if (isEditing) updatePlant(editingId, data);
    else addPlant(data);

    resetForm();
    refresh();
    showStatus(isEditing ? 'Perubahan tersimpan.' : 'Tanaman baru ditambahkan.', 'success');
  } catch (error) {
    showStatus(error.message, 'error');
  } finally {
    busy = false;
    setSaving(false);
    setFormMode(editingId !== null);
  }
});

cancelBtn.addEventListener('click', () => {
  resetForm();
  hideStatus();
});

searchInput.addEventListener('input', refresh);
filterSelect.addEventListener('change', refresh);

const init = async () => {
  resetForm();
  renderLoading();
  showStatus('Memuat data tanaman...', 'info');

  try {
    await simulateLoad(getPlants());
    refresh();
    showStatus('Data berhasil dimuat.', 'success');
  } catch (error) {
    showStatus(`Gagal memuat data: ${error.message}`, 'error');
  }
};

init();
