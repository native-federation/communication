import { channel } from '@softarc/native-federation-communication';
import { createBus } from '@softarc/native-federation-communication/setup';

declare const maybe: boolean | undefined;
channel('a', { retain: maybe });
channel('a', { bus: createBus() });
// @ts-expect-error an explicit undefined bus throws, so exactOptionalPropertyTypes refuses it
channel('a', { bus: undefined });
