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

    const existing = await Country.findOneBy({ code: item.code });
    if (!existing) {
      const created = Country.create({
        code: item.code,
        name: item.name,
        emoji: item.emoji,
        capital: item.capital,
        specialStatus,
        specialNote,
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
      existing.continent?.id !== continent.id
    ) {
      existing.name = item.name;
      existing.emoji = item.emoji;
      existing.capital = item.capital;
      existing.specialStatus = specialStatus;
      existing.specialNote = specialNote;
      existing.continent = continent;
      await existing.save();
      updated += 1;
    }
  }

  console.log(
    `Pays synchronisés : ${inserted} ajoutés, ${updated} mis à jour (total attendu : ${countriesRaw.length}).`
  );
};
