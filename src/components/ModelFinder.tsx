import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Compass, X } from 'lucide-react';
import type { ModelCategory, ModelFamily } from '../types/model';
import { useCatalogFilters, useCatalogDerived, type SortKey } from '../hooks/useCatalogFilters';
import { countMatchingCatalog, type CatalogCriteria } from '../services/catalogFiltering';
import { useFocusTrap } from '../hooks/useFocusTrap';

/**
 * The model finder: three questions, and the catalogue narrowed to the answer.
 *
 * ## Why this exists
 *
 * The catalogue is a rail of facets, and a rail is a good tool for somebody who already knows what
 * they are looking for. It is a poor first step for somebody who does not: the rail asks for
 * "provider", "free tier", "capability", "status" and "sort" before it shows anything, and the
 * honest answer to "which model should I use?" is usually a *goal* ("cheapest model that can
 * write code") rather than a facet list.
 *
 * So the finder asks the goal-shaped questions and then applies the answer to the same filters the
 * rail applies. The reader can keep narrowing in the rail afterwards, or clear everything and
 * start again.
 *
 * ## The number it prints
 *
 * The finder prints how many models its current answers would show **before** the reader applies
 * them. That number comes from `countMatchingCatalog`, the same predicate the grid filters with
 * (`services/catalogFiltering.ts`), so it cannot disagree with the grid: it is the same function
 * over the same rows. This is the site's standing rule — a number in a filter surface must equal
 * the number of models you get when you click it.
 *
 * ## What it will not do
 *
 * It does not rank, score or recommend a single winner. The answers narrow the catalogue and set
 * the sort; the reader still sees every model that matches, with its own measured and published
 * numbers, and the page never claims one model is "the best" at anything the site has not measured.
 */

interface ModelFinderProps {
  /** Called when the reader closes the dialog. */
  onClose: () => void;
  /** The catalogue as this reader sees it — their keys may have added models. */
  families: ModelFamily[];
  /** The reader's search text, because it narrows the catalogue too. */
  searchQuery: string;
}

/** The capability answers, in the rail's own order and wording. */
const CAPABILITIES: Array<{ value: ModelCategory; label: string }> = [
  { value: 'coding', label: 'Coding' },
  { value: 'reasoning', label: 'Reasoning' },
  { value: 'chat', label: 'Fast Chat' },
  { value: 'vision', label: 'Vision' },
  { value: 'embedding', label: 'Embeddings' },
  { value: 'audio', label: 'Audio' },
  { value: 'search', label: 'Search' }
];

/** What the reader cares about. Each answer sets the grid's sort, and nothing else. */
const PRIORITIES: Array<{ value: SortKey; label: string; note: string }> = [
  { value: 'recommended', label: 'Recommended and healthy', note: 'The site’s own order: live first, then measured latency.' },
  { value: 'price', label: 'Cheapest published price', note: 'Published prices only. A model with no published price sorts last, never first.' },
  { value: 'speed', label: 'Fastest measured throughput', note: 'Only models this browser measured have a speed. The rest sort last.' },
  { value: 'latency', label: 'Lowest measured latency', note: 'Only models this browser measured have a latency. The rest sort last.' },
  { value: 'context', label: 'Largest context window', note: 'The publisher’s published window.' }
];

/** The constraints the reader can add on top of the goal. */
const CONSTRAINTS: Array<{ value: 'none' | 'free' | 'operational'; label: string; note: string }> = [
  { value: 'none', label: 'No constraint', note: 'Every model that matches the goal.' },
  { value: 'free', label: 'Free on at least one gateway', note: 'A model free through one provider counts as free, even if another charges.' },
  { value: 'operational', label: 'Observed working right now', note: 'Only models with an observed status and no known fault. Unmeasured models are excluded.' }
];

export const ModelFinder: React.FC<ModelFinderProps> = ({ onClose, families, searchQuery }) => {
  const f = useCatalogFilters();
  const derived = useCatalogDerived();
  const dialogRef = useFocusTrap<HTMLDivElement>(true);

  // The reader's answers. The dialog is mounted only while it is open, so these start from the
  // catalogue's current filters: opening the finder on a narrowed catalogue shows what is already
  // in scope rather than resetting it.
  const [capability, setCapability] = useState<string>(f.selectedCategory);
  const [priority, setPriority] = useState<SortKey>(f.sortBy);
  const [constraint, setConstraint] = useState<'none' | 'free' | 'operational'>(
    f.selectedFreeTier === 'all_free' ? 'free' : f.selectedStatus === 'operational' ? 'operational' : 'none'
  );

  /** The criteria the current answers describe. */
  const proposed: CatalogCriteria = useMemo(
    () => ({
      searchQuery,
      selectedProvider: f.selectedProvider,
      selectedFreeTier: constraint === 'free' ? 'all_free' : f.selectedFreeTier,
      selectedCategory: capability,
      selectedStatus: constraint === 'operational' ? 'operational' : f.selectedStatus,
      showRetired: f.showRetired
    }),
    [f, capability, constraint, searchQuery]
  );

  /**
   * How many models the answers would show.
   *
   * The same predicate the grid filters with, so this number is the grid's number.
   */
  const matchCount = useMemo(() => countMatchingCatalog(families, proposed), [families, proposed]);

  const apply = () => {
    f.setSelectedCategory(capability);
    f.setSelectedFreeTier(constraint === 'free' ? 'all_free' : f.selectedFreeTier);
    f.setSelectedStatus(constraint === 'operational' ? 'operational' : f.selectedStatus);
    f.setSortBy(priority);
    onClose();
  };

  /**
   * The dialog is rendered into `document.body`, not in place.
   *
   * The catalogue grid sits inside the app shell, and the shell carries a `transform` while it
   * animates. A transformed ancestor is the containing block for `position: fixed`, so a backdrop
   * rendered in place is positioned against the shell instead of the viewport: the dialog landed
   * a thousand pixels down the page, with its confirm button below the fold and its buttons
   * drawn over the footer's. The portal puts the dialog in the one place where "fixed" still
   * means the screen.
   */
  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="mp-modal-backdrop" onClick={onClose}>
      <div
        className="mp-modal mp-finder"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mp-finder-title"
        ref={dialogRef}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mp-modal__header">
          <div className="mp-finder__title-wrap">
            <h2 id="mp-finder-title" className="mp-modal__title">
              <Compass size={15} aria-hidden="true" />
              <span>Find a model</span>
            </h2>
            <p className="mp-finder__subtitle">
              Three questions, then the catalogue narrowed to the answer. It recommends nothing —
              it filters.
            </p>
          </div>
          <button
            type="button"
            className="mp-btn mp-btn--ghost mp-btn--icon"
            onClick={onClose}
            aria-label="Close the finder"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="mp-modal__body mp-finder__body">
          <fieldset className="mp-finder__group">
            <legend className="mp-finder__legend">What do you need it to do?</legend>
            <div className="mp-finder__choices">
              <button
                type="button"
                className="mp-filter"
                aria-pressed={capability === 'all'}
                onClick={() => setCapability('all')}
              >
                <span className="mp-filter__label">Anything</span>
              </button>
              {CAPABILITIES.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className="mp-filter"
                  aria-pressed={capability === option.value}
                  onClick={() => setCapability(option.value)}
                >
                  <span className="mp-filter__label">{option.label}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mp-finder__group">
            <legend className="mp-finder__legend">What matters most?</legend>
            <div className="mp-finder__choices mp-finder__choices--stack">
              {PRIORITIES.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className="mp-finder__choice"
                  aria-pressed={priority === option.value}
                  onClick={() => setPriority(option.value)}
                >
                  <span className="mp-finder__choice-label">{option.label}</span>
                  <span className="mp-finder__choice-note">{option.note}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mp-finder__group">
            <legend className="mp-finder__legend">Any constraint?</legend>
            <div className="mp-finder__choices mp-finder__choices--stack">
              {CONSTRAINTS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className="mp-finder__choice"
                  aria-pressed={constraint === option.value}
                  onClick={() => setConstraint(option.value)}
                >
                  <span className="mp-finder__choice-label">{option.label}</span>
                  <span className="mp-finder__choice-note">{option.note}</span>
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="mp-modal__footer mp-finder__footer">
          <div className="mp-finder__count-wrap">
            <p className="mp-finder__count">
              <strong>{matchCount}</strong> {matchCount === 1 ? 'model matches' : 'models match'}{' '}
              these answers.
            </p>
            {derived.cataloguePending && (
              <p className="mp-finder__pending">
                the catalogue is still loading — this count is not final yet
              </p>
            )}
          </div>
          <div className="mp-finder__actions">
            <button type="button" className="mp-btn mp-btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className="mp-btn mp-btn--primary"
              onClick={apply}
              disabled={matchCount === 0}
            >
              Show {matchCount} {matchCount === 1 ? 'model' : 'models'}
            </button>
          </div>
          {matchCount === 0 && (
            <p className="mp-finder__note">
              Nothing in the catalogue matches that combination. Loosen a constraint rather than
              reading the empty result as an absence of models.
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
