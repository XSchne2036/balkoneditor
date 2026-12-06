import { useEffect, useState } from 'react';
import {
  GELAENDER,
  type GelaenderArt,
  type GelaenderDefinition,
} from '@/lib/mrermin-data';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const optionalString = (value: unknown) => (typeof value === 'string' && value ? value : undefined);

const parseCatalog = (input: unknown): GelaenderDefinition[] => {
  const values = Array.isArray(input)
    ? input
    : isRecord(input) && Array.isArray(input.gelaender)
      ? input.gelaender
      : [];
  const arts: GelaenderArt[] = ['stahl', 'glas', 'alublech'];

  return values.flatMap((value) => {
    if (!isRecord(value)) return [];
    const id = optionalString(value.id);
    const name = optionalString(value.name);
    const img = optionalString(value.img);
    const art = optionalString(value.art) as GelaenderArt | undefined;
    if (!id || !name || !img || !art || !arts.includes(art)) return [];

    const repeat =
      Array.isArray(value.repeat) &&
      value.repeat.length === 2 &&
      value.repeat.every((v) => typeof v === 'number' && Number.isFinite(v) && v > 0)
        ? ([value.repeat[0], value.repeat[1]] as [number, number])
        : undefined;

    return [{
      id,
      name,
      nameEn: optionalString(value.nameEn),
      art,
      img,
      textureUrl: optionalString(value.textureUrl),
      alphaMapUrl: optionalString(value.alphaMapUrl),
      color: optionalString(value.color),
      repeat,
    }];
  });
};

const loadSource = async (url: string) => {
  try {
    const response = await fetch(url, { cache: 'no-cache' });
    if (!response.ok) return [];
    return parseCatalog(await response.json());
  } catch {
    // Der integrierte Katalog bleibt bei fehlender Datei oder nicht erreichbarer API nutzbar.
    return [];
  }
};

let catalogRequest: Promise<GelaenderDefinition[]> | undefined;

export const loadGelaenderCatalog = () => {
  if (!catalogRequest) {
    const apiUrl = import.meta.env.VITE_GELAENDER_API_URL as string | undefined;
    const sources = ['/config/gelaender.json', ...(apiUrl ? [apiUrl] : [])];
    catalogRequest = Promise.all(sources.map(loadSource)).then((externalCatalogs) => {
      const merged = new Map(GELAENDER.map((entry) => [entry.id, entry]));
      externalCatalogs.flat().forEach((entry) => merged.set(entry.id, entry));
      return Array.from(merged.values());
    });
  }
  return catalogRequest;
};

/** Integrierte Geländer sofort anzeigen; FTP-JSON und optionale Hersteller-API anschließend zusammenführen. */
export const useGelaenderCatalog = () => {
  const [catalog, setCatalog] = useState<GelaenderDefinition[]>(GELAENDER);

  useEffect(() => {
    let active = true;
    void loadGelaenderCatalog().then((entries) => {
      if (active) setCatalog(entries);
    });
    return () => {
      active = false;
    };
  }, []);

  return catalog;
};

export const findGelaender = (catalog: GelaenderDefinition[], id: string) =>
  catalog.find((entry) => entry.id === id) ?? GELAENDER[0];
