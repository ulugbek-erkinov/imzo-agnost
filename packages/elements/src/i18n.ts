/** UI texts in Uzbek (Latin), Russian and English. Picked from the element's or the page's `lang`. */
const MESSAGES = {
  uz: {
    connecting: 'E-IMZO bilan ulanmoqda…',
    ready: 'E-IMZO {version} ulandi',
    mobileReady: 'ID-karta orqali telefonda imzolang',
    notInstalled: 'E-IMZO dasturi topilmadi. O‘rnating va qayta urinib ko‘ring.',
    download: 'E-IMZO ni yuklab olish',
    permissionDenied:
      'Brauzer E-IMZO ga (127.0.0.1) ulanishni bloklagan. Sayt sozlamalarida “Local network” ruxsatini yoqing.',
    outdated: 'E-IMZO versiyasi eski. Yangilang.',
    apiKeyRejected: 'Bu domen uchun API-KEY qabul qilinmadi.',
    unavailable: 'Imzolash imkoni yo‘q.',
    noKeys: 'Kalit topilmadi',
    expired: 'muddati tugagan',
    validTo: 'amal qiladi:',
    sign: 'Imzolash',
    signing: 'Imzolanmoqda…',
    selectKey: 'Avval kalitni tanlang',
    scanQr: 'QR kodni E-IMZO ID-CARD ilovasi bilan skanerlang',
    openApp: 'E-IMZO ilovasini ochish',
    waiting: 'Kutilmoqda… {seconds} s',
    done: 'Imzolandi',
  },
  ru: {
    connecting: 'Подключение к E-IMZO…',
    ready: 'E-IMZO {version} подключён',
    mobileReady: 'Подпишите на телефоне с ID-картой',
    notInstalled: 'Программа E-IMZO не найдена. Установите её и повторите попытку.',
    download: 'Скачать E-IMZO',
    permissionDenied:
      'Браузер заблокировал доступ к E-IMZO (127.0.0.1). Разрешите «Local network» в настройках сайта.',
    outdated: 'Версия E-IMZO устарела. Обновите её.',
    apiKeyRejected: 'API-KEY для этого домена не принят.',
    unavailable: 'Подпись недоступна.',
    noKeys: 'Ключи не найдены',
    expired: 'истёк',
    validTo: 'действует до',
    sign: 'Подписать',
    signing: 'Подписание…',
    selectKey: 'Сначала выберите ключ',
    scanQr: 'Отсканируйте QR-код в приложении E-IMZO ID-CARD',
    openApp: 'Открыть E-IMZO',
    waiting: 'Ожидание… {seconds} с',
    done: 'Подписано',
  },
  en: {
    connecting: 'Connecting to E-IMZO…',
    ready: 'E-IMZO {version} connected',
    mobileReady: 'Sign on your phone with your ID card',
    notInstalled: 'E-IMZO was not found. Install it and try again.',
    download: 'Download E-IMZO',
    permissionDenied:
      'The browser blocked access to E-IMZO (127.0.0.1). Allow "Local network" in the site settings.',
    outdated: 'E-IMZO is out of date. Please update it.',
    apiKeyRejected: 'The API-KEY for this domain was rejected.',
    unavailable: 'Signing is not available.',
    noKeys: 'No keys found',
    expired: 'expired',
    validTo: 'valid to',
    sign: 'Sign',
    signing: 'Signing…',
    selectKey: 'Select a key first',
    scanQr: 'Scan the QR code with the E-IMZO ID-CARD app',
    openApp: 'Open E-IMZO',
    waiting: 'Waiting… {seconds} s',
    done: 'Signed',
  },
} as const;

export type MessageKey = keyof (typeof MESSAGES)['en'];
export type Lang = keyof typeof MESSAGES;

export function langOf(el: Element): Lang {
  const lang = (el.closest('[lang]')?.getAttribute('lang') ?? 'uz').slice(0, 2).toLowerCase();
  return lang in MESSAGES ? (lang as Lang) : 'en';
}

export function t(
  lang: Lang,
  key: MessageKey,
  vars: Readonly<Record<string, string | number>> = {},
): string {
  return MESSAGES[lang][key].replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? ''));
}

/** Official download page for the desktop app. */
export const EIMZO_DOWNLOAD_URL = 'https://e-imzo.soliq.uz/download' as const;
