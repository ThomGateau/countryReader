import * as fs from "fs";
import * as path from "path";
import { Continent } from "./src/entities/Continent";
import { Country } from "./src/entities/Country";
import { Departement } from "./src/entities/Departement";

interface RawDepartement {
  numero: string;
  departement: string;
  prefecture: string;
  region: string;
}

interface RawCountry {
  code: string;
  name: string;
  emoji: string;
  capital: string;
  continentName: string;
  specialStatus?: string | null;
  specialNote?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  currencies?: string[];
  officialLanguages?: string[];
  religions?: string[];
  governmentType?: string | null;
  headOfState?: string | null;
  wikiSummary?: string | null;
  wikiUrl?: string | null;
}

const DEPARTEMENTS_FILE = path.resolve(__dirname, "departements-france.json");
const COUNTRIES_FILE = path.resolve(__dirname, "countries-world.json");
const DEFAULT_CONTINENTS = [
  "Europe",
  "Afrique",
  "Asie",
  "Océanie",
  "Amérique",
];

export const saveData = async () => {
  const existingDeptCount = await Departement.count();
  if (existingDeptCount === 0) {
    const filedata = fs.readFileSync(DEPARTEMENTS_FILE, "utf-8");
    const dataToSave: RawDepartement[] = JSON.parse(filedata);

    for (const el of dataToSave) {
      const newDepartement = Departement.create({
        numero: el.numero,
        departement: el.departement,
        prefecture: el.prefecture,
        region: el.region,
      });
      await newDepartement.save();
    }
    console.log(`Départements sauvegardés (${dataToSave.length}).`);
  } else {
    console.log(`Départements déjà présents (${existingDeptCount}).`);
  }

  const continentMap = new Map<string, Continent>();
  for (const name of DEFAULT_CONTINENTS) {
    let continent = await Continent.findOneBy({ name });
    if (!continent) {
      continent = Continent.create({ name });
      await continent.save();
    }
    continentMap.set(name, continent);
  }

  // Remove empty Antarctica continent if present with no countries
  const antarctica = await Continent.findOne({
    where: { name: "Antarctique" },
    relations: ["countries"],
  });
  if (antarctica && (!antarctica.countries || antarctica.countries.length === 0)) {
    await antarctica.remove();
    console.log('Continent vide "Antarctique" supprimé.');
  }

  const countriesRaw: RawCountry[] = JSON.parse(
    fs.readFileSync(COUNTRIES_FILE, "utf-8")
  );
  let inserted = 0;
  let updated = 0;

  for (const item of countriesRaw) {
    const continent = continentMap.get(item.continentName);
    if (!continent) continue;

    const specialStatus = item.specialStatus?.trim() || null;
    const specialNote = item.specialNote?.trim() || null;
    const details = {
      latitude: item.latitude ?? null,
      longitude: item.longitude ?? null,
      currencies: item.currencies ?? [],
      officialLanguages: item.officialLanguages ?? [],
      religions: item.religions ?? [],
      governmentType: item.governmentType ?? null,
      headOfState: item.headOfState ?? null,
      wikiSummary: item.wikiSummary ?? null,
      wikiUrl: item.wikiUrl ?? null,
    };
    const sameDetails = (country: Country) =>
      (country.latitude ?? null) === details.latitude &&
      (country.longitude ?? null) === details.longitude &&
      (country.currencies ?? []).join("|") === details.currencies.join("|") &&
      (country.officialLanguages ?? []).join("|") === details.officialLanguages.join("|") &&
      (country.religions ?? []).join("|") === details.religions.join("|") &&
      (country.governmentType ?? null) === details.governmentType &&
      (country.headOfState ?? null) === details.headOfState &&
      (country.wikiSummary ?? null) === details.wikiSummary &&
      (country.wikiUrl ?? null) === details.wikiUrl;

    const existing = await Country.findOneBy({ code: item.code });
    if (!existing) {
      const created = Country.create({
        code: item.code,
        name: item.name,
        emoji: item.emoji,
        capital: item.capital,
        specialStatus,
        specialNote,
        ...details,
        continent,
      });
      await created.save();
      inserted += 1;
    } else if (
      existing.name !== item.name ||
      existing.capital !== item.capital ||
      existing.emoji !== item.emoji ||
      (existing.specialStatus ?? null) !== specialStatus ||
      (existing.specialNote ?? null) !== specialNote ||
      existing.continent?.id !== continent.id ||
      !sameDetails(existing)
    ) {
      Object.assign(existing, {
        name: item.name,
        emoji: item.emoji,
        capital: item.capital,
        specialStatus,
        specialNote,
        ...details,
        continent,
      });
      await existing.save();
      updated += 1;
    }
  }

  console.log(
    `Pays synchronisés : ${inserted} ajoutés, ${updated} mis à jour (total attendu : ${countriesRaw.length}).`
  );
};
