import type { Bus, ChannelName, ChannelValue, EmitOptions } from '../domain/bus/bus.contract.js';
import { busFrom } from './bus-from.js';
import { getGlobalBus } from './slot.js';

// Not on Bus itself: overloads there would break every app that implements Bus, e.g. a test fake.
type InstalledBus = Omit<Bus, 'emit'> & {
  /** @deprecated Set `retain` once per channel instead: `channel(name, { retain: false })`. */
  emit<K extends ChannelName>(
    channel: K,
    value: ChannelValue<K>,
    options: EmitOptions | undefined
  ): void;
  // Last, because Parameters<typeof bus.emit> and the like see only the last overload.
  emit<K extends ChannelName>(channel: K, value: ChannelValue<K>, options?: EmitOptions): void;
};

export const bus: InstalledBus = busFrom(getGlobalBus);
