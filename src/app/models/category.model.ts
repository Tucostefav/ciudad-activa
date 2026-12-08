export interface Category {
  id: string;
  name: string;
  description?: string;
}

// Lo que el administrador escribe al crear o editar una categoría
export type CategoryInput = Pick<Category, 'name' | 'description'>;

// Límites que también validan las reglas de Firestore
export const CATEGORY_NAME_MAX = 40;
export const CATEGORY_DESCRIPTION_MAX = 120;
