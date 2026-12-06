// State aplikasi (in-memory) dan fungsi pengolah datanya.
// File ini tidak menyentuh DOM sama sekali.

import { generateId, addDays, todayISO, getWateringStatus } from '../utils/helpers.js';

const today = todayISO();

let plants = [
  {
    id: generateId(),
    name: 'Monstera Deliciosa',
    species: 'Hias daun',
    light: 'Teduh sebagian',
    interval: 5,
    height: 62,
    lastWatered: addDays(today, -6),
    ownerEmail: 'odoo@email.com',
    notes: 'Taruh dekat jendela timur.',
  },
  {
    id: generateId(),
    name: 'Echeveria Lilacina',
    species: 'Sukulen',
    light: 'Cahaya penuh',
    interval: 10,
    height: 8.5,
    lastWatered: addDays(today, -3),
    ownerEmail: 'odoo@email.com',
    notes: '',
  },
  {
    id: generateId(),
    name: 'Anggrek Bulan Putih',
    species: 'Anggrek',
    light: 'Teduh sebagian',
    interval: 7,
    height: 40,
    lastWatered: addDays(today, -7),
    ownerEmail: 'odoo@email.com',
    notes: 'Siram pagi hari saja.',
  },
];

export const getPlants = () => [...plants];

export const findPlantById = (id) => plants.find((plant) => plant.id === id);

export const addPlant = (data) => {
  const plant = { id: generateId(), ...data };
  plants.push(plant);
  return plant;
};

export const updatePlant = (id, changes) => {
  const index = plants.findIndex((plant) => plant.id === id);
  if (index === -1) throw new Error('Tanaman tidak ditemukan.');

  plants[index] = { ...plants[index], ...changes };
  return plants[index];
};

export const deletePlant = (id) => {
  const before = plants.length;
  plants = plants.filter((plant) => plant.id !== id);
  return plants.length < before;
};

export const filterPlants = ({ keyword = '', species = '' } = {}) => {
  const query = keyword.trim().toLowerCase();

  return plants.filter(({ name, species: plantSpecies }) => {
    const matchName = name.toLowerCase().includes(query);
    const matchSpecies = species === '' || plantSpecies === species;
    return matchName && matchSpecies;
  });
};

export const getSummary = () => {
  const summary = { total: plants.length, late: 0, due: 0 };

  plants.forEach((plant) => {
    const { level } = getWateringStatus(plant);
    if (level === 'late') summary.late += 1;
    if (level === 'due') summary.due += 1;
  });

  return summary;
};
