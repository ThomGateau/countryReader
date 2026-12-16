const CONTINENT_CLASS_MAP: Record<string, string> = {
  europe: "continent-europe",
  afrique: "continent-afrique",
  asie: "continent-asie",
  amerique: "continent-amerique",
  oceanie: "continent-oceanie",
  antarctique: "continent-antarctique",
};

export function getContinentBadgeClass(name: string): string {
  const normalized = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

  return CONTINENT_CLASS_MAP[normalized] ?? "continent-default";
}
