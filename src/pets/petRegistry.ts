import { byteBot } from './byteBot';
import { emberSlime } from './emberSlime';
import { kuroNeko } from './kuroNeko';
import { PetDefinition } from './types';

/**
 * Central Registry for DeskPet 2.5D companions.
 * To add a new pet in V2+, create a file in `src/pets/` implementing `PetDefinition`
 * and append it to `PET_REGISTRY` below.
 */
export const PET_REGISTRY: readonly PetDefinition[] = [
  byteBot,
  kuroNeko,
  emberSlime,
];

export const DEFAULT_PET_ID = byteBot.id;

export function getPetById(id: string): PetDefinition {
  return PET_REGISTRY.find((pet) => pet.id === id) ?? PET_REGISTRY[0];
}
