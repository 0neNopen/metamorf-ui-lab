import { useId, useState } from 'react';
import { TabList, TabPanel } from '../controls/Tabs';
import { InspectPanel } from '../inspector/InspectPanel';
import { RemixLab } from '../inspector/RemixLab';
import { KineticHeading } from '../motion/KineticHeading';

const TABS = [
  { id: 'inspect', label: 'Inspect & Export' },
  { id: 'remix', label: 'Remix Lab' },
] as const;
type TabId = (typeof TABS)[number]['id'];

/** Zone 4: the tokens that draw the page, three ways to take them along, and a mixer for new ones. */
export function TokenInspector() {
  const [tab, setTab] = useState<TabId>('inspect');
  const group = useId();

  return (
    <section id="inspector" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 md:pb-24 lg:px-8">
      <div data-scroll-anchor className="reading-pane rule-t grid items-end gap-x-10 gap-y-4 pt-10 md:pt-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="meta text-ink">04 / Tokens &amp; Remix</p>
          <KineticHeading as="h2" text="Token inspector" className="title-lg mt-4" />
        </div>
        <p className="max-w-[55ch] lg:col-span-5">
          These values are drawing the page you are looking at. Contrast is calculated here, in your browser, from the
          WCAG 2.1 luminance formula. Export the set, or mix a new one from the parts of all sixteen themes.
        </p>
      </div>

      <TabList
        group={group}
        label="Tokens and remix"
        tabs={TABS}
        value={tab}
        onChange={setTab}
        className="mt-10 w-full md:mt-14 md:w-104"
      />
      <TabPanel group={group} id="inspect" open={tab === 'inspect'} className="pt-10">
        <InspectPanel />
      </TabPanel>
      <TabPanel group={group} id="remix" open={tab === 'remix'} className="pt-10">
        <RemixLab />
      </TabPanel>
    </section>
  );
}
