import { useState } from 'react';
import { STRESS_MODES, type StressMode } from '../../data/stress';
import { SegmentedControl } from '../controls/SegmentedControl';
import { KineticHeading } from '../motion/KineticHeading';
import { AnatomyDeckWidget } from '../widgets/AnatomyDeckWidget';
import { AudioSynthWidget } from '../widgets/AudioSynthWidget';
import { AuthControlWidget } from '../widgets/AuthControlWidget';
import { MetricsWidget } from '../widgets/MetricsWidget';

/** Zone 2: four working mini-apps in a 7+5 over 5+7 composition. */
export function LiveLabSection() {
  const [stressMode, setStressMode] = useState<StressMode>('normal');
  return (
    <section id="lab" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
      <div data-scroll-anchor className="reading-pane mb-10 grid items-end gap-x-10 gap-y-4 md:mb-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="meta text-ink">02 / Live Lab</p>
          <KineticHeading as="h2" text="Live component anatomy" className="title-lg mt-4" />
        </div>
        <div className="min-w-0 lg:col-span-5">
          <p className="meta mb-2">Stress test</p>
          <SegmentedControl label="Stress test" className="stress-modes w-full"
            options={STRESS_MODES} value={stressMode} onChange={setStressMode} />
        </div>
      </div>

      {/* A fresh sample resets local inputs, transport and validation without touching studio preferences. */}
      <div className="lab-grid" key={stressMode} data-stress={stressMode}>
        <AudioSynthWidget stressMode={stressMode} />
        <AuthControlWidget stressMode={stressMode} />
        <AnatomyDeckWidget stressMode={stressMode} />
        <MetricsWidget stressMode={stressMode} />
      </div>
    </section>
  );
}
