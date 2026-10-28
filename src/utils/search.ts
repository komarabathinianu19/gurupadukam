import { CATEGORIES, getCategory } from '@/constants/categories';
import type { Purohit, ServiceCategory } from '@/types';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

export function searchCategories(query: string): ServiceCategory[] {
  const q = norm(query);
  if (!q) return CATEGORIES;
  return CATEGORIES.filter((c) => [c.name, c.tagline, ...c.keywords].some((t) => norm(t).includes(q)));
}

export function filterPurohits(list: Purohit[], query: string, categoryId?: string | null): Purohit[] {
  const q = norm(query);
  return list.filter((p) => {
    if (categoryId && !p.serviceIds.includes(categoryId)) return false;
    if (!q) return true;
    const services = p.serviceIds.map((id) => getCategory(id)).filter((c): c is ServiceCategory => !!c);
    const hay = [p.name, p.city, ...p.languages, ...services.flatMap((c) => [c.name, ...c.keywords])];
    return hay.some((t) => norm(t).includes(q));
  });
}
