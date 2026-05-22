"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_FIRST_DAY_OF_WEEK = exports.DEFAULT_LOCALE = exports.DEFAULT_LANGUAGE = exports.DEFAULT_LOCALE_DATA = exports.LocaleImportFns = exports.DateTimeLocales = exports.RTL_LANGUAGES = exports.AUTO_SWITCH_LNGS = exports.LanguageCode = void 0;
const en_GB_1 = __importDefault(require("@angular/common/locales/en-GB"));
/**
 * All of available app languages
 * ! Should use lowercase
 */
var LanguageCode;
(function (LanguageCode) {
    LanguageCode["ar"] = "ar";
    LanguageCode["de"] = "de";
    LanguageCode["cs"] = "cs";
    LanguageCode["en"] = "en";
    LanguageCode["es"] = "es";
    LanguageCode["fa"] = "fa";
    LanguageCode["fi"] = "fi";
    LanguageCode["fr"] = "fr";
    LanguageCode["hr"] = "hr";
    LanguageCode["id"] = "id";
    LanguageCode["it"] = "it";
    LanguageCode["ja"] = "ja";
    LanguageCode["ko"] = "ko";
    LanguageCode["nl"] = "nl";
    LanguageCode["nb"] = "nb";
    LanguageCode["pl"] = "pl";
    LanguageCode["pt"] = "pt";
    LanguageCode["pt_br"] = "pt-br";
    LanguageCode["ru"] = "ru";
    LanguageCode["sk"] = "sk";
    LanguageCode["sv"] = "sv";
    LanguageCode["tr"] = "tr";
    LanguageCode["uk"] = "uk";
    LanguageCode["zh"] = "zh";
    LanguageCode["zh_tw"] = "zh-tw";
    LanguageCode["ro"] = "ro";
    LanguageCode["ro_md"] = "ro-md";
    LanguageCode["vi"] = "vi";
})(LanguageCode || (exports.LanguageCode = LanguageCode = {}));
/**
 * We're assuming that the other language speakers are likely to speak English
 * and as English offers most likely the best experience, we use it as default
 */
exports.AUTO_SWITCH_LNGS = [
    LanguageCode.zh,
    LanguageCode.zh_tw,
    LanguageCode.ar,
    LanguageCode.fa,
    LanguageCode.ja,
    LanguageCode.ko,
    LanguageCode.ru,
    LanguageCode.tr,
];
exports.RTL_LANGUAGES = [LanguageCode.ar, LanguageCode.fa];
/**
 * This is a specification used to date-time localization
 * ! Should use lowercase
 */
exports.DateTimeLocales = {
    ...LanguageCode,
    en_gb: `${LanguageCode.en}-gb`,
    en_us: `${LanguageCode.en}-us`,
    tr_tr: `${LanguageCode.tr}-tr`,
    de_de: `${LanguageCode.de}-de`,
    fr_fr: `${LanguageCode.fr}-fr`,
    es_es: `${LanguageCode.es}-es`,
    it_it: `${LanguageCode.it}-it`,
    ru_ru: `${LanguageCode.ru}-ru`,
    zh_cn: `${LanguageCode.zh}-cn`,
    ja_jp: `${LanguageCode.ja}-jp`,
    ko_kr: `${LanguageCode.ko}-kr`,
    cs_cz: `${LanguageCode.cs}-cz`,
    sk_sk: `${LanguageCode.sk}-sk`,
    uk_ua: `${LanguageCode.uk}-ua`,
    ro_ro: `${LanguageCode.ro}-ro`,
    ro_md: `${LanguageCode.ro}-md`,
    pl_pl: `${LanguageCode.pl}-pl`,
};
/**
 * Maps locale keys to dynamic import functions for lazy loading.
 * Only the default locale (en-GB) is statically imported; all others
 * are loaded on demand to reduce the initial bundle size.
 */
exports.LocaleImportFns = {
    en: () => Promise.resolve({ default: en_GB_1.default }),
    en_gb: () => Promise.resolve({ default: en_GB_1.default }),
    en_us: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/en'))),
    tr_tr: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/tr'))),
    de_de: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/de'))),
    de: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/de'))),
    fr_fr: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/fr'))),
    es_es: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/es'))),
    es: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/es'))),
    it_it: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/it'))),
    pt_br: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/pt'))),
    ru_ru: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/ru'))),
    ru: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/ru'))),
    zh_cn: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/zh'))),
    ja_jp: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/ja'))),
    ja: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/ja'))),
    ko_kr: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/ko'))),
    ko: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/ko'))),
    zh_tw: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/zh'))),
    ar: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/ar'))),
    cs_cz: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/cs'))),
    cs: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/cs'))),
    fa: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/fa'))),
    fi: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/fi'))),
    fr: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/fr'))),
    id: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/id'))),
    it: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/it'))),
    pl_pl: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/pl'))),
    pl: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/pl'))),
    pt: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/pt'))),
    nl: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/nl'))),
    nb: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/nb'))),
    hr: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/hr'))),
    uk_ua: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/uk'))),
    uk: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/uk'))),
    sk_sk: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/sk'))),
    sk: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/sk'))),
    sv: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/sv'))),
    tr: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/tr'))),
    zh: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/zh'))),
    ro: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/ro'))),
    ro_ro: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/ro'))),
    ro_md: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/ro-MD'))),
    vi: () => Promise.resolve().then(() => __importStar(require('@angular/common/locales/vi'))),
};
/** Default locale data, statically imported for instant availability */
exports.DEFAULT_LOCALE_DATA = en_GB_1.default;
exports.DEFAULT_LANGUAGE = LanguageCode.en;
exports.DEFAULT_LOCALE = exports.DateTimeLocales.en_gb;
exports.DEFAULT_FIRST_DAY_OF_WEEK = 1; // monday
//# sourceMappingURL=locale.constants.js.map