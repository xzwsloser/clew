import { useEffect, useState } from 'react';
import type { ModelCatalog, ModelRoute } from '@clew/shared/contracts';
import { callClewRpc } from '../api.js';

export function ModelPicker({
  selected,
  onChange,
  t,
  disabled,
}: {
  selected?: ModelRoute;
  onChange: (route?: ModelRoute) => void;
  disabled: boolean;
  t: (key: string) => string;
}) {
  const [catalog, setCatalog] = useState<ModelCatalog>();
  const [revision, refresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    void callClewRpc<ModelCatalog>('models/list', {}, controller.signal).then((result) => {
      if (!controller.signal.aborted) setCatalog(result.ok ? result.value : { options: [] });
    });
    return () => controller.abort();
  }, [revision]);
  const options = catalog?.options ?? [];
  const index = options.findIndex(
    (o) => o.provider === selected?.provider && o.model === selected?.model,
  );
  return (
    <div className="clew-btn-row">
      <select
        className="clew-select-xs"
        style={{ flex: 1, minWidth: 0, maxWidth: '100%' }}
        aria-label={t('ui.qa.chooseModel')}
        data-testid="clew-model-select"
        title={selected ? selected.provider + ' · ' + selected.model : t('ui.qa.followHost')}
        disabled={disabled}
        value={!selected ? '' : index}
        onChange={(e) => {
          const option = e.target.value === '' ? undefined : options[Number(e.target.value)];
          onChange(option && { provider: option.provider, model: option.model });
        }}
      >
        <option value="">
          {t('ui.qa.followHost')}
          {catalog?.current && ' · ' + catalog.current.model}
        </option>
        {selected && index < 0 && (
          <option value="-1" disabled>
            {selected.model}
          </option>
        )}
        {options.map((o, i) => (
          <option key={JSON.stringify([o.provider, o.model])} value={i}>
            {o.name}
            {options.some((other) => other.name === o.name && other.provider !== o.provider) &&
              ' · ' + o.provider}
          </option>
        ))}
      </select>
      <button
        className="clew-btn-xs"
        type="button"
        title={t('ui.qa.reloadModels')}
        aria-label={t('ui.qa.reloadModels')}
        disabled={disabled}
        onClick={() => refresh((n) => n + 1)}
      >
        ↻
      </button>
    </div>
  );
}
