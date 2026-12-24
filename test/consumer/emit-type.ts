// Uses of the type of `bus.emit` that compiled against 4.0.0. Parameters, .call and contextual typing
// see only the last overload, so that one has to be the 4.0.0 signature.
import { bus } from '@softarc/native-federation-communication';

export const send = (...args: Parameters<typeof bus.emit>) => bus.emit(...args);
send('a', 1);

const wrap =
  <A extends unknown[]>(fn: (...args: A) => void) =>
  (...args: A) =>
    fn(...args);
wrap(bus.emit)('a', 1);
bus.emit.call(bus, 'a', 1);

export const fake: typeof bus = {
  protocol: 1,
  version: 'fake',
  emit: (channel, value, options) => console.log(channel, value, options?.retain),
  on: () => () => {},
  peek: () => undefined,
};
