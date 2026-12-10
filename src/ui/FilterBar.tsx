import type { Epoch, Filter, Library } from '../library/types.ts';

interface Props {
  filter: Filter;
  onChange: (filter: Filter) => void;
  library: Library;
  decades: number[];
}

export function FilterBar({ filter, onChange, library, decades }: Props) {
  const set = (patch: Partial<Filter>) => onChange({ ...filter, ...patch });
  return (
    <div class="filters" role="search">
      <input
        class="search"
        id="filter-query"
        type="search"
        placeholder="Spieler, Turnier oder Jahr"
        aria-label="Suche"
        value={filter.query}
        onInput={(e) => set({ query: e.currentTarget.value })}
      />
      <select id="filter-epoch" aria-label="Epoche" value={filter.epoch} onChange={(e) => set({ epoch: e.currentTarget.value as Epoch })}>
        <option value="all">Alle Epochen</option>
        <option value="masters">Meister 1950–2015</option>
        <option value="ai">KI-Ära ab 2016</option>
      </select>
      <select
        id="filter-decade"
        aria-label="Jahrzehnt"
        value={filter.decade === null ? '' : String(filter.decade)}
        onChange={(e) => set({ decade: e.currentTarget.value === '' ? null : Number(e.currentTarget.value) })}
      >
        <option value="">Alle Jahrzehnte</option>
        {decades.map((d) => (
          <option key={d} value={String(d)}>
            {d}er
          </option>
        ))}
      </select>
      <select
        id="filter-collection"
        aria-label="Sammlung"
        value={filter.collection ?? ''}
        onChange={(e) => set({ collection: e.currentTarget.value === '' ? null : e.currentTarget.value })}
      >
        <option value="">Alle Sammlungen</option>
        {library.collections.map((c) => (
          <option key={c.id} value={c.id}>
            {c.title}
          </option>
        ))}
      </select>
      <div class="checks">
        <label>
          <input id="filter-favorites" type="checkbox" checked={filter.favoritesOnly} onChange={(e) => set({ favoritesOnly: e.currentTarget.checked })} />
          Nur Favoriten
        </label>
        <label>
          <input id="filter-unseen" type="checkbox" checked={filter.unseenOnly} onChange={(e) => set({ unseenOnly: e.currentTarget.checked })} />
          Nur ungesehene
        </label>
      </div>
    </div>
  );
}
