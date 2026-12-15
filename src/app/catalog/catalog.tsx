"use client";

import { useState } from "react";
import data from "../../../public/cards.json";
import styles from "./catalog.module.css";
import { Box, Chip } from "@mui/material";

interface Card {
  name: string;
  class?: string | string[];
  text?: string;
  cost?: number;
  copies?: number;
  strength?: number;
  gold?: number;
  light?: string | number;
  xp?: number;
  vp?: number;
  health?: number;
  weight?: number;
  level?: number;
  ambusher?: boolean;
  doomladen?: boolean;
}

interface Group {
  type: string;
  cards?: Card[];
  families?: { name: string; cards: Card[] }[];
}

const categories: Record<string, [string, string]> = {
  Heroes: ["Héros", "⚔"], Monsters: ["Monstre", "♜"], Thunderstone: ["Thunderstone", "◆"],
  Treasure: ["Trésor", "✧"], Village: ["Village", "⚒"], Disease: ["Maladie", "✹"],
  Guardian: ["Gardien", "♜"], Basic: ["Base", "◇"], Special: ["Spéciale", "✶"], Setting: ["Lieu", "⌖"],
};
const stats = {
  cost: "Coût", health: "Santé", strength: "Force", weight: "Poids", gold: "Or",
  light: "Lumière", xp: "XP", vp: "PV", level: "Niveau", copies: "Exemplaires",
} as const;
const statKeys = Object.keys(stats) as (keyof typeof stats)[];
const compare = (a: string, b: string) => a.localeCompare(b, "fr", { numeric: true });
const normalize = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[’‘]/g, "'");
const cards = data.flatMap(set => set.contents.flatMap((group: Group) => {
  const batches = [{ name: "", cards: group.cards ?? [] }, ...(group.families ?? [])];
  return batches.flatMap(batch => batch.cards.map(card => {
    const classes = [card.class ?? []].flat().filter(Boolean);
    const search = normalize([card.name, card.text, batch.name, set.set, set.abbr,
      group.type, categories[group.type]?.[0], ...classes].join(" "));
    return { ...card, classes, search, family: batch.name, type: group.type, set: set.set, abbr: set.abbr };
  }));
})).map((card, id) => ({ ...card, id }));
const types = [...new Set(cards.map(card => card.type))].sort((a,b) => compare(categories[a][0], categories[b][0]));
const classes = [...new Set(cards.flatMap(card => card.classes))].sort(compare);
const sets = [...data].sort((a,b) => compare(a.set, b.set));
const batchSize = 24;

type CatalogCard = (typeof cards)[number];

function catalogueEntry(members: CatalogCard[], family: string) {
  const first = members[0];
  return {
    id: family ? `family-${first.id}` : first.id,
    name: family || first.name, family, type: first.type, set: first.set, members,
    cost: Math.min(...members.map(card => card.cost ?? Infinity)),
  };
}

const individualEntries = cards.map(card => catalogueEntry([card], ""));
const families = new Map<string, CatalogCard[]>();
for (const card of cards) {
  if (!card.family) continue;
  const key = JSON.stringify([card.set, card.type, card.family]);
  const members = families.get(key);
  if (members) members.push(card);
  else families.set(key, [card]);
}
const groupedEntries = [
  ...individualEntries.filter(entry => !entry.members[0].family),
  ...Array.from(families.values(), members => catalogueEntry(members, members[0].family)),
];

interface FilterProps {
  label: string;
  placeholder: string;
  options: { value: string; label: string }[];
  selected: string[];
  onChange: (values: string[]) => void;
}

function MultiFilter({ label, placeholder, options, selected, onChange }: FilterProps) {
  const selectedOptions = options.filter(option => selected.includes(option.value));
  const caption = selectedOptions.map(option => option.label).join(", ");
  return <fieldset className={styles.multiFilter}>
    <legend>{label}</legend>
    <details>
      <summary aria-label={`${label} — ${caption || placeholder}`}>
        {selectedOptions.length > 0
          ? <>
            {selectedOptions.map(option =>
              <Chip
                key={option.value}
                className={styles.selectedOption}
                label={option.label}
                size="small"
                color="primary"
                sx={{
                  margin: "0 0.25rem 0.25rem 0",
                }}
              />
            )}
          </>
          : placeholder
        }
      </summary>
      <div className={styles.options}>
        {options.map(option => <label key={option.value}>
          <input type="checkbox" checked={selected.includes(option.value)} onChange={event =>
            onChange(event.target.checked ? [...selected, option.value] : selected.filter(value => value !== option.value))} />
          {option.label}
        </label>)}
      </div>
    </details>
  </fieldset>;
}

export default function Catalog() {
  const [query, setQuery] = useState("");
  const [selectedSets, setSets] = useState<string[]>([]);
  const [selectedTypes, setTypes] = useState<string[]>([]);
  const [selectedClasses, setClasses] = useState<string[]>([]);
  const [sort, setSort] = useState("az");
  const [listView, setListView] = useState(false);
  const [groupFamilies, setGroupFamilies] = useState(true);
  const [limit, setLimit] = useState(batchSize);
  const words = normalize(query).trim().split(/\s+/);
  const entries = groupFamilies ? groupedEntries : individualEntries;
  const matches = entries.filter(entry => (!selectedSets.length || selectedSets.includes(entry.set))
    && (!selectedTypes.length || selectedTypes.includes(entry.type))
    && entry.members.some(card => (!selectedClasses.length || card.classes.some(trait => selectedClasses.includes(trait)))
      && words.every(word => card.search.includes(word))));
  matches.sort((a, b) => {
    const name = compare(a.name, b.name);
    if (sort === "za") return -name;
    if (sort === "set") return compare(a.set, b.set) || name;
    if (sort === "cost") return a.cost - b.cost || name;
    return name;
  });
  function reset() {
    setSets([]); setTypes([]); setClasses([]); setQuery(""); setLimit(batchSize);
  }
  function update<T,>(setter: (value: T) => void, value: T) {
    setter(value); setLimit(batchSize);
  }
  return <div className={styles.page} lang="fr">
    <header className={styles.header}><div className={styles.brand}><i aria-hidden="true">ϟ</i> THUNDERSTONE</div><span>Catalogue</span></header>
    <main className={styles.main}>
      <section className={styles.hero}>
        <div className={styles.landscape} aria-hidden="true"><i /><b /></div>
        <h1>Catalogue des cartes</h1>
        <p><strong>{cards.length}</strong> cartes <em>◆</em> <strong>{sets.length}</strong> sets <em>◆</em> <strong>{types.length}</strong> types</p>
      </section>
      <div className={styles.shell}>
        <aside className={styles.filters}>
          <h2>Filtres</h2>
          <MultiFilter label="Set" placeholder="Tous les sets" selected={selectedSets} options={sets.map(s => ({ value: s.set, label: s.set }))} onChange={values => update(setSets, values)} />
          <MultiFilter label="Type de carte" placeholder="Tous les types" selected={selectedTypes} options={types.map(t => ({ value: t, label: categories[t][0] }))} onChange={values => update(setTypes, values)} />
          <MultiFilter label="Classe" placeholder="Toutes les classes" selected={selectedClasses} options={classes.map(c => ({ value: c, label: c }))} onChange={values => update(setClasses, values)} />
          <button disabled={!(query || selectedSets.length || selectedTypes.length || selectedClasses.length)} onClick={reset}>Réinitialiser</button>
        </aside>
        <section className={styles.results} aria-label="Résultats du catalogue">
          <div className={styles.toolbar}>
            <label className={styles.search}><i aria-hidden="true" /><input aria-label="Rechercher dans le catalogue" type="search" placeholder="Rechercher une carte, une famille, un effet…" value={query} onChange={e => update(setQuery, e.target.value)} /></label>
            <select aria-label="Trier les cartes" value={sort} onChange={e => update(setSort, e.target.value)}><option value="az">Nom (A–Z)</option><option value="za">Nom (Z–A)</option><option value="set">Set (A–Z)</option><option value="cost">Coût croissant</option></select>
          </div>
          <div className={styles.heading}>
            <h2>Cartes</h2><span aria-live="polite">{matches.length} résultat{matches.length > 1 ? "s" : ""}</span>
            <label className={styles.familyToggle}>
              <input type="checkbox" role="switch" checked={groupFamilies}
                onChange={event => update(setGroupFamilies, event.target.checked)} />
              Regrouper par famille
            </label>
            <div className={styles.viewSwitch} role="group" aria-label="Mode d’affichage">
              <button type="button" aria-pressed={!listView} onClick={() => setListView(false)}>Tuiles</button>
              <button type="button" aria-pressed={listView} onClick={() => setListView(true)}>Liste</button>
            </div>
          </div>
          <div className={listView ? styles.list : styles.grid}>{matches.slice(0, limit).map(entry =>
            <article className={styles.card} data-type={entry.type} key={entry.id}>
              {!listView && <>
                <div className={styles.cardTop}><span>{categories[entry.type][0]}</span><i aria-hidden="true">{categories[entry.type][1]}</i></div>
                <h3 lang="en">{entry.name}</h3><small>{entry.set.replace(/^AD: /, "")}</small>
              </>}
              <details><summary>{listView ? <>
                <span className={styles.rowName} lang="en">{entry.name}</span>
                <span className={styles.rowMeta}>{categories[entry.type][0]} · {entry.set.replace(/^AD: /, "")}</span>
              </> : entry.family ? "Fiche de famille" : "Fiche de carte"}</summary><div className={styles.details}>
                {entry.members.map(card => <div key={card.id} className={styles.member}>
                {entry.family ? <h4 lang="en">{card.name}</h4> : card.family && <p>Famille · <span lang="en">{card.family}</span></p>}
                {!!card.classes.length && <p lang="en">{card.classes.join(" · ")}</p>}
                {card.text && <p lang="en">{card.text}</p>}
                <dl>{statKeys.filter(k => card[k] !== undefined).map(k => <div key={k}><dt>{stats[k]}</dt><dd>{card[k]}</dd></div>)}</dl>
                {card.ambusher && <p>Ambusher</p>}{card.doomladen && <p>Doomladen</p>}
                {!card.text && <p>Texte de carte indisponible.</p>}
                </div>)}
              </div></details>
            </article>)}</div>
          {!matches.length && <div className={styles.empty}><h3>Aucune carte trouvée</h3><p>Modifiez la recherche ou les filtres.</p><button onClick={reset}>Afficher toutes les cartes</button></div>}
          {matches.length > limit && <button className={styles.more} onClick={() => setLimit(limit + batchSize)}>Afficher plus de cartes</button>}
        </section>
      </div>
    </main>
  </div>;
}
