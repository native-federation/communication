import type { Channel, ChannelName, ChannelOptions } from '../domain/bus/bus.contract.js';
import { assertChannel } from '../bus/arguments.js';
import { bus as globalBus } from './global-bus.js';

/**
 * Returns a handle on one channel, so its name and `retain` setting are given once.
 * `retain` applies to emits through this handle only.
 */
export function channel<K extends ChannelName>(name: K, options?: ChannelOptions): Channel<K> {
  assertChannel(name);
  const { retain, bus = globalBus } = options ?? {};
  return Object.freeze<Channel<K>>({
    emit: value => bus.emit(name, value, { retain }),
    on: (listener, onOptions) => bus.on(name, listener, onOptions),
    peek: () => bus.peek(name),
  });
}
