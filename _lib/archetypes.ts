import archetypes from "@/_data/archetypes.json";

export type Archetype = {
  key: string;
  name: string;
  description: string;
  image: string;
  bg?: string;
};

export const getArchetypeByKey = (key?: string): Archetype | null => {
  if (!key) return null;
  return archetypes.find(a => a.key === key.toLowerCase()) ?? null;
};
