import { create } from "zustand"
import { BANNERS, FAQS, PAGES } from "@/data/cms.mock"

const upsert = (list, item) => (list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item])
const move = (list, id, dir, same = () => true) => {
  const i = list.findIndex((x) => x.id === id)
  let j = i + dir
  while (j >= 0 && j < list.length && !same(list[i], list[j])) j += dir
  if (j < 0 || j >= list.length) return list
  const next = [...list]
  ;[next[i], next[j]] = [next[j], next[i]]
  return next
}

/** TEMPORARY mock store (replaced by React Query + API). */
export const useCmsStore = create((set) => ({
  banners: BANNERS,
  pages: PAGES,
  faqs: FAQS,
  saveBanner: (b) => set((s) => ({ banners: upsert(s.banners, b) })),
  moveBanner: (id, dir) => set((s) => ({ banners: move(s.banners, id, dir, (a, b) => a.place === b.place) })),
  removeBanner: (id) => set((s) => ({ banners: s.banners.filter((b) => b.id !== id) })),
  savePage: (p) => set((s) => ({ pages: upsert(s.pages, p) })),
  saveFaq: (f) => set((s) => ({ faqs: upsert(s.faqs, f) })),
  moveFaq: (id, dir) => set((s) => ({ faqs: move(s.faqs, id, dir, (a, b) => a.category === b.category) })),
  removeFaq: (id) => set((s) => ({ faqs: s.faqs.filter((f) => f.id !== id) })),
}))
