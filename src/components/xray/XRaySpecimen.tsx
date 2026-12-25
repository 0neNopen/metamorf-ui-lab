import { CircleCheck, TriangleAlert } from 'lucide-react';
import { memo, type Dispatch } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { formatColor } from '../../themes/contrast';
import { Backdrop } from '../chrome/AmbientBackdrop';
import { SwatchDots } from '../controls/SwatchDots';
import { ToggleSwitch } from '../controls/ToggleSwitch';
import { ThemeButton } from '../motion/ThemeButton';
import { humidityOf, LIMIT, type PanelAction, type PanelState } from './panel';

interface XRaySpecimenProps {
  side: 'A' | 'B';
  panel: PanelState;
  dispatch: Dispatch<PanelAction>;
}

/**
 * One climate panel for a room of works on paper. Every row has a fixed height, so whatever the theme
 * does to type and padding, each part lies exactly over its twin in the other layer.
 *
 * Side B repeats side A for the eye only: assistive tech skips it, so its controls stay out of the tab order.
 */
export const XRaySpecimen = memo(function XRaySpecimen({ side, panel, dispatch }: XRaySpecimenProps) {
  const { theme } = useTheme();
  const humidity = humidityOf(panel);
  const excess = humidity - LIMIT;
  const tabIndex = side === 'B' ? -1 : undefined;
  const StateIcon = excess > 0 ? TriangleAlert : CircleCheck;

  return (
    <>
      <Backdrop pattern={theme.backdropPattern} className="absolute" />

      <div className="xray-label" data-side={side}>
        <span className="index-tag meta">{side}</span>
        <div className="min-w-0">
          <p className="title max-lg:hidden">{theme.name}</p>
          <p className="title lg:hidden">{theme.shortName}</p>
          <div className="mt-3 max-xl:hidden">
            <p className="meta">{theme.era}</p>
            <p className="meta">{theme.surfaceParadigm}</p>
            <div className="xray-swatches mt-3">
              <SwatchDots colors={theme.swatches} />
            </div>
          </div>
        </div>
      </div>

      <div className="specimen">
        <div className="surface">
          <div className="surface-head">
            <span className="index-tag meta">X</span>
            <p className="title">Climate</p>
            <span className="meta tabular ms-auto">Reading {panel.readings}</span>
          </div>
          <div className="surface-body">
            <h3 className="specimen-title">Works on paper</h3>

            <div className="specimen-row h-10 justify-between gap-3">
              <span className="badge">Gallery 4</span>
              <span className="flex items-center gap-2.5">
                <span className="swatch h-7! w-9!" aria-hidden="true">
                  <span style={{ background: theme.tokens.accentPrimary }} />
                </span>
                <span className="font-mono text-sm font-bold">{formatColor(theme.tokens.accentPrimary)}</span>
              </span>
            </div>

            <div className="mt-4 h-17">
              <div className="flex h-10 items-center justify-between gap-4">
                <span className="meta">Humidity, limit {LIMIT}%</span>
                <span className="figure text-3xl">{humidity}%</span>
              </div>
              <div
                role="meter"
                aria-label="Humidity"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={humidity}
                aria-valuetext={`${humidity} percent`}
                className="gauge mt-2"
              >
                <span className="gauge-fill" style={{ '--v': humidity / 100 }} />
                <span className="gauge-limit" style={{ '--v': LIMIT / 100 }} />
              </div>
            </div>

            <p
              role="status"
              data-state={excess > 0 ? 'error' : 'valid'}
              className="notice well specimen-row mt-5 h-12 gap-3 px-4"
            >
              <StateIcon size={20} strokeWidth={2.25} aria-hidden="true" className="flex-none" />
              {excess > 0 ? `${excess} points over` : 'Inside the limit'}
            </p>

            <div className="specimen-row mt-3 h-14">
              <ToggleSwitch
                label="Dryer"
                hint="Holds it under 55%."
                checked={panel.drying}
                onChange={() => dispatch('toggle-dryer')}
                tabIndex={tabIndex}
              />
            </div>

            <ThemeButton className="mt-3 h-12 w-full" tabIndex={tabIndex} onClick={() => dispatch('take-reading')}>
              Take a reading
            </ThemeButton>
          </div>
        </div>
      </div>
    </>
  );
});
