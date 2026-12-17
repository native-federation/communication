// Augmented by consumers via declaration merging.
export interface Channels {}
// `string & {}` accepts any name without collapsing the union, so editors still complete declared names.
export type ChannelName = keyof Channels | (string & {});
export type ChannelValue<K> = K extends keyof Channels ? Channels[K] : unknown;
export type Listener<T> = (value: T) => void;
export type Unsubscribe = () => void;
// retain: false = deliver to current listeners only and clear the channel's retained value.
export type EmitOptions = {
  /** @deprecated Set it once per channel instead: `channel(name, { retain: false })`. */
  retain?: boolean;
};
// replay: false = skip the retained value and receive live values only.
export type OnOptions = { signal?: AbortSignal; replay?: boolean };
export type Envelope = { channel: string; value: unknown; retain: boolean };
export type TapListener = (envelope: Envelope) => void;
export type Tap = {
  // Not EmitOptions: a bridge passes on each envelope's own retain, so it is not deprecated here.
  emit(channel: string, value: unknown, options?: { retain?: boolean }): void;
  replay(): void;
  close(): void;
};

// The typed view of a bus; typed access goes through `bus` or `createBus()`.
export type Bus = {
  readonly protocol: number;
  readonly version: string;
  emit<K extends ChannelName>(channel: K, value: ChannelValue<K>, options?: EmitOptions): void;
  on<K extends ChannelName>(
    channel: K,
    listener: Listener<ChannelValue<K>>,
    options?: OnOptions
  ): Unsubscribe;
  peek<K extends ChannelName>(channel: K): ChannelValue<K> | undefined;
  // Optional for good: members added after protocol 1 are optional, and the inert bus has none.
  tap?(name: string, listener: TapListener): Tap | undefined;
  /**
   * Sets whether emits that don't say so themselves are retained, for everyone on this bus.
   * Initially `true`. Missing on a bus installed by 4.0.0.
   */
  retain?(enabled: boolean): void;
};

export type ChannelOptions = {
  /** Keep the last emitted value for later listeners and `peek`. Default: the bus's, see `bus.retain`. */
  retain?: boolean;
  /** The bus to use. Default: the installed bus. */
  bus?: Bus;
};
export type Channel<K extends ChannelName> = {
  emit(value: ChannelValue<K>): void;
  on(listener: Listener<ChannelValue<K>>, options?: OnOptions): Unsubscribe;
  peek(): ChannelValue<K> | undefined;
};

declare global {
  // Every copy's declaration merges into this one interface, so a member never changes type and a
  // later one is added optional. An option or semantic change that an older bus would ignore needs a
  // protocol bump that callers check before relying on it.
  interface NativeFederationBus {
    readonly protocol: number;
    readonly version: string;
    emit(channel: string, value: unknown, options?: EmitOptions): void;
    on(channel: string, listener: (value: unknown) => void, options?: OnOptions): () => void;
    peek(channel: string): unknown;
    tap?(name: string, listener: TapListener): Tap | undefined;
    retain?(enabled: boolean): void;
  }
  var __NF_BUS__: NativeFederationBus | undefined;
}
