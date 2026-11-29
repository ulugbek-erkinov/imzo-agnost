import type { PfxCertificateItem } from '@imzokit/protocol';

const alias = (cn: string, pinfl: string, serial: string, from: string, to: string): string =>
  `cn=${cn},name=${cn.split(' ')[1] ?? cn},surname=${cn.split(' ')[0] ?? cn},c=uz,uid=400000000,` +
  `1.2.860.3.16.1.2=${pinfl},serialnumber=${serial},validfrom=${from},validto=${to}`;

/** Sample keys in the exact shape `pfx.list_all_certificates` returns. */
export const fixtures: {
  readonly pfx: {
    readonly valid: PfxCertificateItem;
    readonly expired: PfxCertificateItem;
    readonly organisation: PfxCertificateItem;
  };
} = {
  pfx: {
    valid: {
      disk: 'C:\\',
      path: 'DSKEYS',
      name: 'DS3000000000000_valid',
      alias: alias(
        'ivanov ivan',
        '30000000000000',
        '7700001',
        '2026.01.01 00:00:00',
        '2028.01.01 23:59:59',
      ),
    },
    expired: {
      disk: 'C:\\',
      path: 'DSKEYS',
      name: 'DS3000000000001_expired',
      alias: alias(
        'petrov petr',
        '30000000000001',
        '7700002',
        '2020.01.01 00:00:00',
        '2022.01.01 23:59:59',
      ),
    },
    organisation: {
      disk: 'D:\\',
      path: 'DSKEYS',
      name: 'DS301234567_org',
      alias:
        'cn=sidorov sidor,o=ooo "imzo, test",t=director,uid=400000002,1.2.860.3.16.1.1=301234567,' +
        '1.2.860.3.16.1.2=30000000000002,serialnumber=7700003,validfrom=2026.01.01 00:00:00,validto=2028.01.01 23:59:59',
    },
  },
};
