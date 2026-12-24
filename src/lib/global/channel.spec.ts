import { createBus } from '../bus/create-bus.js';
import { channel } from './channel.js';
import { installGlobalBus } from './slot.js';

describe('channel', () => {
  beforeEach(() => {
    delete globalThis.__NF_BUS__;
  });

  afterAll(() => {
    delete globalThis.__NF_BUS__;
  });

  it('emits, subscribes and peeks on the installed bus, retaining by default', () => {
    const installed = installGlobalBus(createBus());
    const { emit, on, peek } = channel('a');
    const received: unknown[] = [];

    emit(1);
    const off = on(value => received.push(value));
    installed.emit('a', 2);
    off();
    emit(3);

    expect(received).toEqual([1, 2]);
    expect(peek()).toBe(3);
    expect(installed.peek('a')).toBe(3);
  });

  it('keeps nothing with retain: false, and clears what was retained', () => {
    const installed = installGlobalBus(createBus());
    const toast = channel('toast', { retain: false });
    const live = vi.fn();
    const late = vi.fn();
    installed.emit('toast', 'old');

    toast.on(live, { replay: false });
    toast.emit('saved');
    toast.on(late);

    expect(live.mock.calls).toEqual([['saved']]);
    expect(late).not.toHaveBeenCalled();
    expect(toast.peek()).toBeUndefined();
  });

  // The setting is the handle's, not the channel's: nothing is stored on the shared bus.
  it('leaves direct emits and other handles on the same channel alone', () => {
    const bus = installGlobalBus(createBus());
    channel('a', { retain: false }).emit(1);

    bus.emit('a', 2);
    expect(bus.peek('a')).toBe(2);
    channel('a').emit(3);
    expect(bus.peek('a')).toBe(3);
  });

  // A 4.0.0 bus knows retain only as an emit option, so that is what the handle must send.
  it('passes retain as the emit option', () => {
    const emit = vi.fn();
    const bus = { ...createBus(), emit };

    channel('a', { retain: false, bus }).emit(1);
    channel('a', { bus }).emit(2);

    expect(emit.mock.calls).toEqual([
      ['a', 1, { retain: false }],
      ['a', 2, { retain: undefined }],
    ]);
  });

  it('follows bus.retain unless the handle sets its own', () => {
    const bus = createBus();
    bus.retain!('a', false);

    channel('a', { bus, retain: true }).emit(1);
    expect(bus.peek('a')).toBe(1);
    channel('a', { bus }).emit(2);

    expect(bus.peek('a')).toBeUndefined();
  });

  it('uses options.bus instead of the installed bus', () => {
    const installed = installGlobalBus(createBus());
    const own = createBus();

    channel('a', { bus: own }).emit(1);

    expect(own.peek('a')).toBe(1);
    expect(installed.peek('a')).toBeUndefined();
  });

  it('can be created before a bus is installed', () => {
    const early = channel('a');
    const installed = installGlobalBus(createBus());

    early.emit(1);

    expect(installed.peek('a')).toBe(1);
  });

  it('passes the signal on', () => {
    const controller = new AbortController();
    const handle = channel('a', { bus: createBus() });
    const listener = vi.fn();

    handle.on(listener, { signal: controller.signal });
    controller.abort();
    handle.emit(1);

    expect(listener).not.toHaveBeenCalled();
  });

  it('rejects a name that is not a string when it is created', () => {
    expect(() => channel(1 as never)).toThrow(TypeError);
    expect(() => channel(1 as never)).toThrow(/A channel must be a string, got number/);
  });

  // e.g. an iframe that has no bus yet: its values must not go to this page instead.
  it('refuses an explicit undefined bus instead of using the installed one', () => {
    installGlobalBus(createBus());

    expect(() => channel('a', { bus: undefined as never })).toThrow(TypeError);
    expect(() => channel('a', { bus: undefined as never })).toThrow(/options\.bus is undefined/);
    expect(() => channel('a', { bus: null as never })).toThrow(/options\.bus is null/);
  });

  // e.g. a class instance with getters; connectTransport reads its options the same way.
  it('reads inherited options', () => {
    const installed = installGlobalBus(createBus());
    const own = createBus();
    own.emit('a', 'old');

    channel('a', Object.create({ bus: own, retain: false })).emit(1);

    expect(installed.peek('a')).toBeUndefined();
    expect(own.peek('a')).toBeUndefined();
  });

  it('ignores a second argument to emit', () => {
    const handle = channel('a', { bus: createBus() });

    // @ts-expect-error emit takes only a value
    handle.emit(1, { retain: false });

    expect(handle.peek()).toBe(1);
  });

  it('drops calls with a warning while no bus is installed', async () => {
    vi.resetModules();
    const { channel: fresh } = await import('./channel.js');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const listener = vi.fn();
    const handle = fresh('a', { retain: true });

    const off = handle.on(listener);
    handle.emit(1);
    off();

    expect(listener).not.toHaveBeenCalled();
    expect(handle.peek()).toBeUndefined();
    expect(warn.mock.calls).toEqual([
      [expect.stringMatching(/No bus is available here, so on\('a'\)/)],
    ]);
    warn.mockRestore();
  });
});
