import { describe, expect, it } from 'vitest';
import { personOf } from '../src/index.ts';

describe('personOf', () => {
  it('reads CN, PINFL, TIN and organisation fields', () => {
    expect(
      personOf({
        CN: 'IVANOV IVAN',
        UID: '400000000',
        '1.2.860.3.16.1.2': '30000000000000',
        '1.2.860.3.16.1.1': '300000000',
        O: 'ACME',
        T: 'Director',
      }),
    ).toEqual({
      name: 'IVANOV IVAN',
      pinfl: '30000000000000',
      tin: '400000000',
      organizationTin: '300000000',
      organization: 'ACME',
      title: 'Director',
    });
  });

  it('accepts lower-case keys and leaves missing fields undefined', () => {
    expect(personOf({ cn: 'A B' })).toMatchObject({
      name: 'A B',
      pinfl: undefined,
      tin: undefined,
    });
  });
});
