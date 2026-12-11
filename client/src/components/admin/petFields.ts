import type { FieldDef } from './CrudTable';

export type PetRow = { id: string; name: string; species: string; breed: string; age: string; sex: string; weightKg: number | null; medicalNotes: string; ownerId: string; ownerName?: string };

export const petFields: FieldDef<PetRow>[] = [
  { key: 'name', label: 'Name', type: 'text', required: true },
  { key: 'species', label: 'Species', type: 'select', options: ['Dog', 'Cat', 'Bird', 'Rabbit', 'Other'], required: true },
  { key: 'breed', label: 'Breed', type: 'text' },
  { key: 'age', label: 'Age', type: 'text' },
  { key: 'sex', label: 'Sex', type: 'select', options: ['Male', 'Female', 'Unknown'] },
  { key: 'weightKg', label: 'Weight (kg)', type: 'number' },
  { key: 'medicalNotes', label: 'Medical notes', type: 'textarea', hideInTable: true },
];
