import { byteBot } from './byteBot';
import { emberSlime } from './emberSlime';
import { kuroNeko } from './kuroNeko';
import { ANIMAL_PETS } from './themes/animals';
import { CARTOON_PETS } from './themes/cartoon';
import { FOOD_PETS } from './themes/food';
import { FOOTBALL_PETS } from './themes/football';
import { PROFESSION_PETS } from './themes/professions';
import { SPORTS_PETS } from './themes/sports';
import { VEHICLE_PETS } from './themes/vehicles';
import { PetDefinition, PetThemeId } from './types';

/**
 * Central Registry for DeskPet 2.5D companions (38 total: 3 V1 classic + 35 across 7 themes).
 * To add a new pet, create a definition implementing `PetDefinition` and register it here.
 */
export const PET_REGISTRY: readonly PetDefinition[] = [
  byteBot,
  kuroNeko,
  emberSlime,
  ...ANIMAL_PETS,
  ...VEHICLE_PETS,
  ...PROFESSION_PETS,
  ...FOOD_PETS,
  ...CARTOON_PETS,
  ...FOOTBALL_PETS,
  ...SPORTS_PETS,
];

export const DEFAULT_PET_ID = byteBot.id;

export function getPetById(id: string): PetDefinition {
  return PET_REGISTRY.find((pet) => pet.id === id) ?? PET_REGISTRY[0];
}

export function getPetsByTheme(theme: PetThemeId | 'all'): readonly PetDefinition[] {
  if (theme === 'all') return PET_REGISTRY;
  return PET_REGISTRY.filter((pet) => pet.theme === theme);
}

export function getThemeCounts(): Record<PetThemeId | 'all', number> {
  const counts: Record<PetThemeId | 'all', number> = {
    all: PET_REGISTRY.length,
    classic: 0,
    animals: 0,
    vehicles: 0,
    professions: 0,
    food: 0,
    cartoon: 0,
    football: 0,
    sports: 0,
  };
  for (const pet of PET_REGISTRY) {
    counts[pet.theme]++;
  }
  return counts;
}
