/** Relative humidity a store for works on paper may reach, in percent. */
export const LIMIT = 55;

/** What the sensor reads in turn, without and with the dryer running. */
const DAMP = [61, 63, 60, 62] as const;
const DRY = [52, 50, 53, 51] as const;

export interface PanelState {
  drying: boolean;
  /** How many readings have been taken. */
  readings: number;
}

export type PanelAction = 'toggle-dryer' | 'take-reading';

export const INITIAL_PANEL: PanelState = { drying: false, readings: 12 };

export function panelReducer(state: PanelState, action: PanelAction): PanelState {
  switch (action) {
    case 'toggle-dryer':
      return { ...state, drying: !state.drying };
    case 'take-reading':
      return { ...state, readings: state.readings + 1 };
  }
}

export const humidityOf = ({ drying, readings }: PanelState): number =>
  (drying ? DRY : DAMP)[readings % DAMP.length];
