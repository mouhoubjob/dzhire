import "server-only";
import { LANGS, type Lang } from "@/i18n/config";

/** Countries that have a picture in public/flags (country-flag-icons, MIT). */
const CODES =
  "AC AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET EU FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU IC ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TA TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XA XC XK XO YE YT ZA ZM ZW".split(" ");

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/[^\p{L}]+/gu, " ").trim().toLowerCase();

/** Everyday names that Intl doesn't know. */
const OTHER: Record<string, string> = {
  uae: "ae", emirates: "ae", emirats: "ae", ksa: "sa", turkiye: "tr", turkey: "tr", turquie: "tr", uk: "gb", "great britain": "gb", england: "gb",
  angleterre: "gb", usa: "us", us: "us", "etats unis d amerique": "us", "south korea": "kr", korea: "kr", "coree du sud": "kr", russia: "ru",
  "czech republic": "cz", "republique tcheque": "cz", "hong kong": "hk", taiwan: "tw", europe: "eu", "european union": "eu", "union europeenne": "eu",
  الإمارات: "ae", السعودية: "sa", أمريكا: "us", بريطانيا: "gb", أوروبا: "eu",
};

/** English, French and Arabic country names → two-letter code. */
const names = new Map<string, string>(Object.entries(OTHER).map(([name, code]) => [fold(name), code]));
for (const lang of ["en", "fr", "ar"]) {
  const regions = new Intl.DisplayNames([lang], { type: "region" });
  for (const code of CODES) {
    const name = regions.of(code);
    if (name && name !== code) names.set(fold(name), code.toLowerCase());
  }
}

const display = Object.fromEntries(LANGS.map((l) => [l, new Intl.DisplayNames([l], { type: "region" })])) as Record<Lang, Intl.DisplayNames>;
/** Everyday Arabic names, shorter than the official ones Intl gives. */
const SHORT_AR: Record<string, string> = { ae: "الإمارات", sa: "السعودية", eu: "الاتحاد الأوروبي" };

/** The country in each language of the site; as typed by the owner when it isn't recognised. */
export function countryNames(typed: string): Record<Lang, string> {
  const code = flagCode(typed);
  return Object.fromEntries(LANGS.map((l) => [l, code ? (l === "ar" && SHORT_AR[code]) || display[l].of(code.toUpperCase()) || typed : typed])) as Record<Lang, string>;
}

/** Two-letter code of a country written by hand, or null (several countries, or an unknown name). */
export const flagCode = (country: string): string | null => names.get(fold(country)) ?? null;
