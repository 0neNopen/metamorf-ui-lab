import { ChevronLeft, ChevronRight, Eye, RotateCcw, X } from 'lucide-react';
import { useLayoutEffect, useRef, type RefObject } from 'react';
import { useSpatialStage, type RenderMode } from '../../context/SpatialStageContext';
import { useTheme } from '../../context/ThemeContext';
import { getTheme } from '../../themes/registry';
import { RangeSlider, type RangeDisplay } from '../controls/RangeSlider';
import { SegmentedControl } from '../controls/SegmentedControl';
import { ThemeSelect } from '../controls/ThemeSelect';
import { ThemeButton } from '../motion/ThemeButton';

const MODES = [
  { value: 'material', label: 'Material' },
  { value: 'wireframe', label: 'Wireframe' },
  { value: 'clay', label: 'Clay' },
  { value: 'normals', label: 'Normals' },
] as const;
const ICON = { size: 17, 'aria-hidden': true } as const;

interface InstrumentProps {
  label: string;
  signal: RefObject<number>;
  degrees?: boolean;
  onMove?: (value: number) => void;
}

/** An uncontrolled thumb, a printed value and one mutable sample for the next WebGL frame. */
function Instrument({ label, signal, degrees, onMove }: InstrumentProps) {
  const { invalidateRef } = useSpatialStage().signals;
  const display = useRef<RangeDisplay>(null);
  const output = useRef<HTMLOutputElement>(null);
  const unit = degrees ? '°' : '%';
  const scale = degrees ? 1 : 100;
  const print = (value: number) => {
    const text = value + unit;
    display.current?.show(value, text);
    if (output.current) output.current.value = text;
  };
  useLayoutEffect(() => print(Math.round(signal.current * scale)), [signal, scale, unit]);
  return (
    <div className="instrument">
      <div className="meta flex justify-between gap-1">
        <span>{label}</span>
        <output ref={output} className="font-bold text-ink" />
      </div>
      <RangeSlider
        label={label} min={0} max={degrees ? 360 : 100} step={1} value={0} valueText={'0' + unit}
        displayRef={display}
        onChange={(value) => {
          signal.current = value / scale;
          print(value);
          onMove?.(value);
          invalidateRef.current();
        }}
      />
    </div>
  );
}

export function MuseumHud({ dialog }: { dialog: RefObject<HTMLDialogElement | null> }) {
  const studio = useSpatialStage();
  const { theme, stepTheme } = useTheme();
  const { hudHidden, compareThemeId, signals } = studio;
  const partner = compareThemeId ? getTheme(compareThemeId) : null;
  const panel = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const node = panel.current;
    if (!node) return;
    const measure = () => {
      signals.hudHeightRef.current = hudHidden ? 0 : node.offsetHeight + 24;
      signals.invalidateRef.current();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [signals, hudHidden]);

  const positionCut = (percent: number) => dialog.current?.style.setProperty('--cut', percent + '%');
  useLayoutEffect(() => {
    positionCut(signals.splitRatioRef.current * 100);
  }, [signals, dialog]);

  return (
    <>
      <div className="museum-top">
        <div className="museum-index" hidden={hudHidden}>
          <ThemeButton variant="secondary" iconOnly aria-label="Previous exhibit" aria-keyshortcuts="[" onClick={() => stepTheme(-1)}>
            <ChevronLeft {...ICON} />
          </ThemeButton>
          <span className="meta" aria-live="polite">
            {partner ? `A · ${theme.shortName}  |  B · ${partner.shortName}` : theme.name}
          </span>
          <ThemeButton variant="secondary" iconOnly aria-label="Next exhibit" aria-keyshortcuts="]" onClick={() => stepTheme(1)}>
            <ChevronRight {...ICON} />
          </ThemeButton>
        </div>
        <div className="flex gap-2">
          <ThemeButton variant="secondary" iconOnly={hudHidden} aria-label={hudHidden ? 'Show HUD' : 'Hide HUD'}
            aria-keyshortcuts="H" title={hudHidden ? 'Show HUD (H)' : 'Hide HUD (H)'} onClick={studio.toggleHud}>
            {hudHidden ? <Eye {...ICON} /> : <>Hide HUD <kbd className="kbd max-sm:hidden">H</kbd></>}
          </ThemeButton>
          {!hudHidden && (
            <ThemeButton variant="secondary" aria-label="Close" aria-keyshortcuts="Escape F" onClick={studio.close}>
              <X {...ICON} /><span className="max-sm:sr-only">Close</span><kbd className="kbd max-sm:hidden">Esc</kbd>
            </ThemeButton>
          )}
        </div>
      </div>

      <div ref={panel} hidden={hudHidden} className="museum-panel" data-lenis-prevent>
        <div className="museum-controls">
          <SegmentedControl<RenderMode> label="Render mode" options={MODES} value={studio.renderMode}
            onChange={studio.setRenderMode} />
          <div className="instrument-pair">
            <Instrument label="Exploded view" signal={signals.explodeRef} />
            <Instrument label="Light azimuth" signal={signals.lightAzimuthRef} degrees />
          </div>
          <div className="museum-actions">
            <ThemeButton variant="secondary" onClick={studio.resetCamera}>
              <RotateCcw {...ICON} />Reset view
            </ThemeButton>
            <ThemeButton aria-pressed={!!partner}
              onClick={() => studio.setCompareThemeId(partner ? null : theme.contrastWith)}>
              Compare 3D
            </ThemeButton>
          </div>
        </div>
        {partner && (
          <div className="museum-compare">
            <ThemeSelect label="Partner theme B" value={partner.id} onChange={studio.setCompareThemeId} />
            <Instrument label="Cutaway plane" signal={signals.splitRatioRef} onMove={positionCut} />
          </div>
        )}
      </div>
    </>
  );
}
