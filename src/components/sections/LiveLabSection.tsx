import { KineticHeading } from '../motion/KineticHeading';
import { AnatomyDeckWidget } from '../widgets/AnatomyDeckWidget';
import { AudioSynthWidget } from '../widgets/AudioSynthWidget';
import { AuthControlWidget } from '../widgets/AuthControlWidget';
import { MetricsWidget } from '../widgets/MetricsWidget';

/** Zone 2: four working mini-apps in a 7+5 over 5+7 composition. */
export function LiveLabSection() {
  return (
    <section id="lab" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
      <div data-scroll-anchor className="reading-pane mb-10 grid items-end gap-x-10 gap-y-4 md:mb-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="meta text-ink">02 / Live Lab</p>
          <KineticHeading as="h2" text="Live component anatomy" className="title-lg mt-4" />
        </div>
        <p className="max-w-[55ch] lg:col-span-5">
          Four working instruments share one set of markup. Switch themes and only the tokens and the motion profile
          change underneath them.
        </p>
      </div>

      <div className="lab-grid">
        <AudioSynthWidget />
        <AuthControlWidget />
        <AnatomyDeckWidget />
        <MetricsWidget />
      </div>
    </section>
  );
}
