import {
  bus,
  channel,
  type Channel,
  type ChannelOptions,
  type Channels,
  type OnOptions,
  type Unsubscribe,
} from '@softarc/native-federation-communication';

// Accepts declared channels only, so a misspelt name is a compile error.
export type StrictBus = {
  emit<K extends keyof Channels>(channel: K, value: Channels[K]): void;
  on<K extends keyof Channels>(
    channel: K,
    listener: (value: Channels[K]) => void,
    options?: OnOptions
  ): Unsubscribe;
  peek<K extends keyof Channels>(channel: K): Channels[K] | undefined;
};

export const strictBus = bus as StrictBus;

export const strictChannel: <K extends keyof Channels>(
  name: K,
  options?: ChannelOptions
) => Channel<K> = channel;
