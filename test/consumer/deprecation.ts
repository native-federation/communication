// emit's retain option is deprecated on the package's own `bus`; consumer.spec.ts reads the editor
// hints for this file, so a marked line must get one and every other line none.
import { bus, channel, type Bus } from '@softarc/native-federation-communication';

bus.emit('a', 1);
channel('a', { retain: false }).emit(1);
bus.tap?.('logger', () => {})?.emit('a', 1, { retain: false });
bus.emit('a', 1, { retain: false }); // deprecated

// An app's own bus, e.g. a test fake: its parameters keep their inferred types.
export const fake: Bus = {
  protocol: 1,
  version: 'fake',
  emit: (channel, value, options) => console.log(channel, value, options?.retain ?? true),
  on: () => () => {},
  peek: () => undefined,
};
export const own: Bus = bus;
