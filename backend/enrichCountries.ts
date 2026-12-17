import * as fs from "fs";
import * as path from "path";

const FILE = path.resolve(__dirname, "countries-world.json");
const USER_AGENT = "countryReader/1.0 (projet pédagogique)";
const TITLE_OVERRIDES: Record<string, string> = { Chypre: "Chypre (pays)" };

interface RawCountry {
  code: string;
  name: string;
  emoji: string;
  capital: string;
  continentName: string;
  specialStatus?: string | null;
  specialNote?: string | null;
  wikiTitle?: string;
  wikiUrl?: string;
  wikiSummary?: string;
  latitude?: number | null;
  longitude?: number | null;
  currencies?: string[];
  officialLanguages?: string[];
  religions?: string[];
  governmentType?: string;
  headOfState?: string;
}

interface WikiInfo {
  qid: string;
  title: string;
  url: string;
  extract: string;
  latitude: number | null;
  longitude: number | null;
}

interface WikidataInfo {
  currencies: string[];
  languages: string[];
  religions: string[];
  officialReligions: string[];
  governments: string[];
  heads: string[];
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson(url: string, init?: RequestInit): Promise<any> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const response = await fetch(url, {
      ...init,
      headers: { "User-Agent": USER_AGENT, ...init?.headers },
    });
    if (response.ok) return response.json();
    if (response.status !== 429 && response.status < 500) {
      throw new Error(`${response.status} ${response.statusText}`);
    }
    await wait(500 * (attempt + 1));
  }
  throw new Error(`Échec après 3 tentatives : ${url}`);
}

async function fetchWikipedia(names: string[]): Promise<(WikiInfo | null)[]> {
  const url = new URL("https://fr.wikipedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    redirects: "1",
    prop: "extracts|coordinates|pageprops",
    exintro: "1",
    explaintext: "1",
    colimit: "max",
    titles: names.join("|"),
  }).toString();

  const data = await getJson(url.toString());

  const aliases = new Map<string, string>();
  for (const item of [...(data.query?.normalized ?? []), ...(data.query?.redirects ?? [])]) {
    aliases.set(item.from, item.to);
  }
  const pages = new Map<string, any>(
    (data.query?.pages ?? []).map((page: any) => [page.title, page])
  );

  return names.map((name) => {
    let title = name;
    for (let i = 0; i < 3; i += 1) {
      const next = aliases.get(title);
      if (!next) break;
      title = next;
    }
    const page = pages.get(title);
    if (!page) return null;
    const extract: string = page.extract ?? "";
    const short = extract.slice(0, 1200);
    return {
      qid: page.pageprops?.wikibase_item ?? "",
      title,
      url: `https://fr.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`,
      extract: short.length < extract.length ? `${short.trimEnd()} …` : short,
      latitude: page.coordinates?.[0]?.lat ?? null,
      longitude: page.coordinates?.[0]?.lon ?? null,
    };
  });
}

interface InfoboxInfo {
  government: string | null;
  headOfState: string | null;
  secular: boolean;
}

function cleanValue(value: string): string {
  return value
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, "")
    .replace(/<ref[^>]*\/>/g, "")
    .replace(/\{\{[^{}|]*\|([^{}|]*)\}\}/g, "$1")
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/\{\{[^}]*\}\}/g, "")
    .replace(/'{2,}/g, "")
    .replace(/\s*\([^)]*\)\s*$/, "")
    .trim();
}

function infoboxField(text: string, field: string): string | null {
  const match = text.match(new RegExp(`^\\s*\\|\\s*${field}\\s*=\\s*(.*)$`, "m"));
  return match ? cleanValue(match[1]) || null : null;
}

async function fetchInfobox(titles: string[]): Promise<InfoboxInfo[]> {
  const url = new URL("https://fr.wikipedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    prop: "revisions",
    rvprop: "content",
    rvslots: "main",
    titles: titles.join("|"),
  }).toString();

  const data = await getJson(url.toString());
  const pages = new Map<string, any>(
    (data.query?.pages ?? []).map((page: any) => [page.title, page])
  );

  return titles.map((title) => {
    const text: string = pages.get(title)?.revisions?.[0]?.slots?.main?.content ?? "";
    return {
      government: infoboxField(text, "type_gouvernement"),
      headOfState: infoboxField(text, "nom_dirigeant"),
      secular: text.split("\n").some(
        (line) =>
          /\b(?:pays|état|république)\b[^\n]{0,60}?\bla[iï]c(?:qu)?/i.test(line) ||
          /religion[^\n]{0,30}?officiellement\s+séparée\s+de\s+l['’]?État/i.test(line)
      ),
    };
  });
}

function split(value: string | undefined): string[] {
  return value ? value.split("|").filter(Boolean) : [];
}

async function fetchWikidata(qids: string[]): Promise<Map<string, WikidataInfo>> {
  const query = `
SELECT ?country
  (GROUP_CONCAT(DISTINCT ?currencyLabel; separator="|") AS ?currencies)
  (GROUP_CONCAT(DISTINCT ?langLabel; separator="|") AS ?langs)
  (GROUP_CONCAT(DISTINCT ?religionLabel; separator="|") AS ?religions)
  (GROUP_CONCAT(DISTINCT ?officialLabel; separator="|") AS ?officials)
  (GROUP_CONCAT(DISTINCT ?govLabel; separator="|") AS ?govs)
  (GROUP_CONCAT(DISTINCT ?headLabel; separator="|") AS ?heads)
WHERE {
  VALUES ?country { ${qids.map((qid) => `wd:${qid}`).join(" ")} }
  OPTIONAL {
    ?country wdt:P38 ?currency .
    OPTIONAL { ?currency rdfs:label ?cfr . FILTER(LANG(?cfr)="fr") }
    OPTIONAL { ?currency rdfs:label ?cen . FILTER(LANG(?cen)="en") }
    BIND(COALESCE(?cfr, ?cen) AS ?currencyLabel)
  }
  OPTIONAL {
    ?country wdt:P37 ?lang .
    OPTIONAL { ?lang rdfs:label ?lfr . FILTER(LANG(?lfr)="fr") }
    OPTIONAL { ?lang rdfs:label ?len . FILTER(LANG(?len)="en") }
    BIND(COALESCE(?lfr, ?len) AS ?langLabel)
  }
  OPTIONAL {
    ?country wdt:P140 ?religion .
    OPTIONAL { ?religion rdfs:label ?rfr . FILTER(LANG(?rfr)="fr") }
    OPTIONAL { ?religion rdfs:label ?ren . FILTER(LANG(?ren)="en") }
    BIND(COALESCE(?rfr, ?ren) AS ?religionLabel)
  }
  OPTIONAL {
    ?country p:P3075 ?officialStatement .
    ?officialStatement ps:P3075 ?official .
    FILTER NOT EXISTS { ?officialStatement pq:P582 ?officialEnd }
    OPTIONAL { ?official rdfs:label ?ofr . FILTER(LANG(?ofr)="fr") }
    OPTIONAL { ?official rdfs:label ?ofen . FILTER(LANG(?ofen)="en") }
    BIND(COALESCE(?ofr, ?ofen) AS ?officialLabel)
  }
  OPTIONAL {
    ?country wdt:P122 ?gov .
    OPTIONAL { ?gov rdfs:label ?gfr . FILTER(LANG(?gfr)="fr") }
    OPTIONAL { ?gov rdfs:label ?gen . FILTER(LANG(?gen)="en") }
    BIND(COALESCE(?gfr, ?gen) AS ?govLabel)
  }
  OPTIONAL {
    ?country p:P6 ?statement .
    ?statement ps:P6 ?head .
    FILTER NOT EXISTS { ?statement pq:P582 ?end }
    OPTIONAL { ?head rdfs:label ?hfr . FILTER(LANG(?hfr)="fr") }
    OPTIONAL { ?head rdfs:label ?hen . FILTER(LANG(?hen)="en") }
    BIND(COALESCE(?hfr, ?hen) AS ?headLabel)
  }
}
GROUP BY ?country
`;

  const data = await getJson("https://query.wikidata.org/sparql", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ query, format: "json" }),
  });

  const result = new Map<string, WikidataInfo>();
  for (const binding of data.results.bindings) {
    const qid = String(binding.country.value).split("/").pop() as string;
    result.set(qid, {
      currencies: split(binding.currencies?.value),
      languages: split(binding.langs?.value),
      religions: split(binding.religions?.value),
      officialReligions: split(binding.officials?.value),
      governments: split(binding.govs?.value),
      heads: split(binding.heads?.value),
    });
  }
  return result;
}

function governmentType(governments: string[]): string | null {
  const label = governments[0];
  if (!label) return null;
  const value = label.toLowerCase();
  if (value.includes("monarchie")) {
    return value.includes("absolu") ? "Monarchie absolue" : "Monarchie constitutionnelle";
  }
  if (value.includes("théocrat") || value.includes("état islamique")) return "Théocratie";
  if (value.includes("dictature") || value.includes("autoritaire") || value.includes("totalitaire") || value.includes("junte")) return "Dictature";
  if (value.includes("république") || value.includes("démocratie") || value.includes("parlementaire") || value.includes("présidentiel") || value.includes("presidential")) return "Démocratie";
  return label;
}

async function main() {
  const countries: RawCountry[] = JSON.parse(fs.readFileSync(FILE, "utf-8"));
  const titles = countries.map((country) => TITLE_OVERRIDES[country.name] ?? country.name);
  const wiki: (WikiInfo | null)[] = new Array(countries.length);
  for (let i = 0; i < titles.length; i += 20) {
    try {
      wiki.splice(i, 20, ...(await fetchWikipedia(titles.slice(i, i + 20))));
    } catch (error) {
      console.warn(`Wikipédia lot ${i / 20 + 1} : ${(error as Error).message}`);
    }
    await wait(700);
  }

  const wikidata = new Map<string, WikidataInfo>();
  const qids = wiki.flatMap((info) => (info ? [info.qid] : []));
  for (let i = 0; i < qids.length; i += 40) {
    const batch = qids.slice(i, i + 40);
    try {
      for (const [qid, info] of await fetchWikidata(batch)) wikidata.set(qid, info);
    } catch (error) {
      console.warn(`Wikidata lot ${i / 40 + 1} : ${(error as Error).message}`);
    }
  }

  const infobox: InfoboxInfo[] = new Array(countries.length);
  for (let i = 0; i < titles.length; i += 50) {
    try {
      infobox.splice(i, 50, ...(await fetchInfobox(titles.slice(i, i + 50))));
    } catch (error) {
      console.warn(`Infobox lot ${i / 50 + 1} : ${(error as Error).message}`);
    }
    await wait(700);
  }

  countries.forEach((country, index) => {
    const info = wiki[index];
    const extra: WikidataInfo = (info && wikidata.get(info.qid)) ?? {
      currencies: [],
      languages: [],
      religions: [],
      officialReligions: [],
      governments: [],
      heads: [],
    };
    country.wikiTitle = info?.title ?? country.name;
    country.wikiUrl = info?.url ?? "";
    country.wikiSummary = info?.extract ?? "";
    country.latitude = info?.latitude ?? null;
    country.longitude = info?.longitude ?? null;
    country.currencies = extra.currencies;
    country.officialLanguages = extra.languages;
    const religions = [...new Set([...extra.religions, ...extra.officialReligions])];
    country.religions =
      religions.length > 0 ? religions : infobox[index]?.secular ? ["Laïcité"] : [];
    country.governmentType =
      governmentType(extra.governments) ??
      governmentType(infobox[index]?.government ? [infobox[index].government as string] : []);
    country.headOfState = infobox[index]?.headOfState ?? extra.heads[0] ?? null;
  });

  fs.writeFileSync(FILE, `${JSON.stringify(countries, null, 2)}\n`);
  console.log(
    `Enrichissement terminé : ${countries.filter((c) => c.wikiUrl).length}/${countries.length} pays.`
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
