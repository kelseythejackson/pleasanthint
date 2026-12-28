// Type-only test for the React wrapper.
import { useRef } from 'react';
import { PleasantHint, type PleasantHintRef } from 'pleasanthint/react';
import { PleasantHint as CoreLoader } from 'pleasanthint/react/core';

export function Ok() {
  const ref = useRef<PleasantHintRef>(null);
  ref.current?.update({ state: 'done' });
  return (
    <>
      <PleasantHint ref={ref} state="searching" states={{ writing: 'scribble' }} announce="polite" size={24} className="x" />
      <CoreLoader type="my-custom-loader" label={null} maxFps={Number.POSITIVE_INFINITY} />
    </>
  );
}

// @ts-expect-error unknown states are rejected
export const badState = <PleasantHint state="pondering" />;
// @ts-expect-error announce only takes 'off' or 'polite'
export const badAnnounce = <PleasantHint announce="loud" />;
