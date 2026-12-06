// Semua hal yang menyentuh DOM ada di sini.
// Data user hanya dimasukkan lewat textContent / value, tidak pernah lewat innerHTML.

import { formatDate, getWateringStatus } from '../utils/helpers.js';

const FIELD_NAMES = ['name', 'species', 'light', 'interval', 'height', 'lastWatered', 'ownerEmail', 'notes'];

const el = (tag, { className, text, attrs = {} } = {}) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
  return node;
};

const makeButton = (label, className, onClick) => {
  const button = el('button', { className: `btn btn-small ${className}`, text: label, attrs: { type: 'button' } });
  button.addEventListener('click', onClick);
  return button;
};

// ---------- Form ----------

export const readForm = (form) => {
  const raw = Object.fromEntries(new FormData(form));
  return {
    name: (raw.name ?? '').trim(),
    species: raw.species ?? '',
    light: raw.light ?? '',
    interval: (raw.interval ?? '').trim(),
    height: (raw.height ?? '').trim(),
    lastWatered: raw.lastWatered ?? '',
    ownerEmail: (raw.ownerEmail ?? '').trim(),
    notes: (raw.notes ?? '').trim(),
  };
};

export const clearErrors = (form) => {
  FIELD_NAMES.forEach((name) => {
    const message = document.querySelector(`#error-${name}`);
    if (message) message.textContent = '';
    form.elements[name]?.classList.remove('invalid');
  });
};

export const showFieldErrors = (form, errors) => {
  clearErrors(form);
  Object.entries(errors).forEach(([name, message]) => {
    document.querySelector(`#error-${name}`).textContent = message;
    form.elements[name].classList.add('invalid');
  });

  const firstInvalid = form.querySelector('.invalid');
  if (firstInvalid) firstInvalid.focus();
};

export const fillForm = (form, plant) => {
  FIELD_NAMES.forEach((name) => {
    form.elements[name].value = plant[name] ?? '';
  });
};

export const setFormMode = (isEditing) => {
  document.querySelector('#form-title').textContent = isEditing ? 'Edit tanaman' : 'Tambah tanaman';
  document.querySelector('#submit-btn').textContent = isEditing ? 'Simpan perubahan' : 'Simpan tanaman';
  document.querySelector('#cancel-btn').hidden = !isEditing;
};

export const setSaving = (isSaving) => {
  const button = document.querySelector('#submit-btn');
  button.disabled = isSaving;
  if (isSaving) button.textContent = 'Menyimpan...';
};

// ---------- Status & ringkasan ----------

export const showStatus = (message, type = 'info') => {
  const status = document.querySelector('#status');
  status.textContent = message;
  status.className = `status ${type}`;
  status.hidden = false;
};

export const hideStatus = () => {
  document.querySelector('#status').hidden = true;
};

export const renderSummary = ({ total, late, due }) => {
  const container = document.querySelector('#summary');
  container.replaceChildren(
    el('span', { className: 'chip', text: `${total} tanaman` }),
    el('span', { className: 'chip late', text: `${late} telat disiram` }),
    el('span', { className: 'chip due', text: `${due} siram hari ini` })
  );
};

// ---------- Tabel ----------

export const renderLoading = () => {
  const body = document.querySelector('#plant-body');
  const row = el('tr');
  row.append(el('td', { className: 'empty', text: 'Memuat data...', attrs: { colspan: '5' } }));
  body.replaceChildren(row);
};

export const renderPlantTable = (plants, { onEdit, onDelete, onWater }) => {
  const body = document.querySelector('#plant-body');

  if (plants.length === 0) {
    const row = el('tr');
    row.append(el('td', { className: 'empty', text: 'Belum ada tanaman yang cocok. Tambahkan lewat form di samping.', attrs: { colspan: '5' } }));
    body.replaceChildren(row);
    return;
  }

  const rows = plants.map((plant) => {
    const { id, name, species, light, height, interval, lastWatered, notes } = plant;
    const { label, level, dueDate } = getWateringStatus(plant);
    const row = el('tr');

    const nameCell = el('td');
    nameCell.append(el('div', { className: 'plant-name', text: name }));
    nameCell.append(el('div', { className: 'plant-meta', text: light }));
    if (notes) nameCell.append(el('div', { className: 'plant-meta', text: notes }));

    const speciesCell = el('td', { text: species });
    const heightCell = el('td', { text: `${height} cm` });

    const scheduleCell = el('td');
    scheduleCell.append(el('span', { className: `badge ${level}`, text: label }));
    scheduleCell.append(el('div', { className: 'plant-meta', text: `Tiap ${interval} hari, berikutnya ${formatDate(dueDate)}` }));
    scheduleCell.append(el('div', { className: 'plant-meta', text: `Terakhir ${formatDate(lastWatered)}` }));

    const actionCell = el('td');
    const actions = el('div', { className: 'row-actions' });
    actions.append(
      makeButton('Siram', 'btn-water', () => onWater(id)),
      makeButton('Edit', 'btn-edit', () => onEdit(id)),
      makeButton('Hapus', 'btn-delete', () => onDelete(id))
    );
    actionCell.append(actions);

    row.append(nameCell, speciesCell, heightCell, scheduleCell, actionCell);
    return row;
  });

  body.replaceChildren(...rows);
};
