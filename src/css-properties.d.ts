import 'react';

declare module 'react' {
  interface CSSProperties {
    /** Lets `style` carry custom properties without a cast. */
    [property: `--${string}`]: string | number | undefined;
  }
}
