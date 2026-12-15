import { useLang } from '../i18n/context.ts';
import { localize } from '../i18n/lang.ts';
import type { Epoch, Filter, Library } from '../library/types.ts';

interface Props {
  filter: Filter;
  onChange: (filter: Filter) => void;
  library: Library;
  decades: number[];
}

export function FilterBar({ filter, onChange, library, decades }: Props) {
  const { lang, t } = useLang();
  const f = t.filters;
  const set = (patch: Partial<Filter>) => onChange({ ...filter, ...patch });
  return (
    <div class="filters" role="search">
      <input
        class="search"
        id="filter-query"
        type="search"
        placeholder={f.searchPlaceholder}
        aria-label={f.search}
        value={filter.query}
        onInput={(e) => set({ query: e.currentTarget.value })}
      />
      <select id="filter-epoch" aria-label={f.epoch} value={filter.epoch} onChange={(e) => set({ epoch: e.currentTarget.value as Epoch })}>
        <option value="all">{f.epochAll}</option>
        <option value="masters">{f.epochMasters}</option>
        <option value="ai">{f.epochAi}</option>
      </select>
      <select
        id="filter-decade"
        aria-label={f.decade}
        value={filter.decade === null ? '' : String(filter.decade)}
        onChange={(e) => set({ decade: e.currentTarget.value === '' ? null : Number(e.currentTarget.value) })}
      >
        <option value="">{f.decadeAll}</option>
        {decades.map((d) => (
          <option key={d} value={String(d)}>
            {f.decadeName(d)}
          </option>
        ))}
      </select>
      <select
        id="filter-collection"
        aria-label={f.collection}
        value={filter.collection ?? ''}
        onChange={(e) => set({ collection: e.currentTarget.value === '' ? null : e.currentTarget.value })}
      >
        <option value="">{f.collectionAll}</option>
        {library.collections.map((c) => (
          <option key={c.id} value={c.id}>
            {localize(c.title, lang)}
          </option>
        ))}
      </select>
      <div class="checks">
        <label>
          <input id="filter-favorites" type="checkbox" checked={filter.favoritesOnly} onChange={(e) => set({ favoritesOnly: e.currentTarget.checked })} />
          {f.favoritesOnly}
        </label>
        <label>
          <input id="filter-unseen" type="checkbox" checked={filter.unseenOnly} onChange={(e) => set({ unseenOnly: e.currentTarget.checked })} />
          {f.unseenOnly}
        </label>
      </div>
    </div>
  );
}
