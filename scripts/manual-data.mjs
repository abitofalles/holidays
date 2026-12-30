// Hand-checked holiday lists where the open dataset is missing or out of date.
// Row: [date, English name, tentative?]. Tentative = lunar-calendar date that may still shift.
// Sources:
//  India: DoPT Office Memoranda F.No.12/2/2023-JCA of 3 July 2025 (2026) and 16 July 2026 (2027),
//         17 gazetted holidays for Central Government offices in Delhi/New Delhi.
//         2028 is not published yet: festival dates from panchang calendars, Islamic dates from
//         the Umm al-Qura calendar shifted +1 day as India usually observes them. All marked tentative.
//         Islamic holidays in 2027 stay tentative too: DoPT notes they may change with moon sighting.
//  UAE:   Federal public holidays (Eid al-Fitr 1–3 Shawwal, Arafat Day + Eid al-Adha 9–12 Dhu al-Hijjah,
//         Hijri New Year, Prophet's Birthday, Commemoration Day 1 Dec, National Day 2–3 Dec).
//         Islamic dates estimated from the Umm al-Qura calendar, all tentative.

const T = true;

export const MANUAL = {
  IN: {
    2026: [
      ['2026-01-26', 'Republic Day'],
      ['2026-03-04', 'Holi'],
      ['2026-03-21', 'Id-ul-Fitr'],
      ['2026-03-26', 'Ram Navami'],
      ['2026-03-31', 'Mahavir Jayanti'],
      ['2026-04-03', 'Good Friday'],
      ['2026-05-01', 'Buddha Purnima'],
      ['2026-05-27', 'Id-ul-Zuha (Bakrid)'],
      ['2026-06-26', 'Muharram'],
      ['2026-08-15', 'Independence Day'],
      ['2026-08-26', 'Milad-un-Nabi'],
      ['2026-09-04', 'Janmashtami'],
      ['2026-10-02', 'Gandhi Jayanti'],
      ['2026-10-20', 'Dussehra'],
      ['2026-11-08', 'Diwali'],
      ['2026-11-24', 'Guru Nanak Jayanti'],
      ['2026-12-25', 'Christmas Day'],
    ],
    2027: [
      ['2027-01-26', 'Republic Day'],
      ['2027-03-10', 'Id-ul-Fitr', T],
      ['2027-03-23', 'Holi'],
      ['2027-03-26', 'Good Friday'],
      ['2027-04-15', 'Ram Navami'],
      ['2027-04-19', 'Mahavir Jayanti'],
      ['2027-05-17', 'Id-ul-Zuha (Bakrid)', T],
      ['2027-05-20', 'Buddha Purnima'],
      ['2027-06-16', 'Muharram', T],
      ['2027-08-15', 'Independence Day & Milad-un-Nabi'],
      ['2027-08-25', 'Janmashtami'],
      ['2027-10-02', 'Gandhi Jayanti'],
      ['2027-10-09', 'Dussehra'],
      ['2027-10-29', 'Diwali'],
      ['2027-11-14', 'Guru Nanak Jayanti'],
      ['2027-12-25', 'Christmas Day'],
    ],
    2028: [
      ['2028-01-26', 'Republic Day'],
      ['2028-02-27', 'Id-ul-Fitr', T],
      ['2028-03-11', 'Holi', T],
      ['2028-04-03', 'Ram Navami', T],
      ['2028-04-07', 'Mahavir Jayanti', T],
      ['2028-04-14', 'Good Friday'],
      ['2028-05-06', 'Id-ul-Zuha (Bakrid)', T],
      ['2028-05-08', 'Buddha Purnima', T],
      ['2028-06-04', 'Muharram', T],
      ['2028-08-04', 'Milad-un-Nabi', T],
      ['2028-08-13', 'Janmashtami', T],
      ['2028-08-15', 'Independence Day'],
      ['2028-09-27', 'Dussehra', T],
      ['2028-10-02', 'Gandhi Jayanti'],
      ['2028-10-17', 'Diwali', T],
      ['2028-11-02', 'Guru Nanak Jayanti', T],
      ['2028-12-25', 'Christmas Day'],
    ],
  },
  AE: {
    2026: [
      ['2026-01-01', "New Year's Day"],
      ['2026-03-20', 'Eid al-Fitr', T], ['2026-03-21', 'Eid al-Fitr', T], ['2026-03-22', 'Eid al-Fitr', T],
      ['2026-05-26', 'Arafat Day', T], ['2026-05-27', 'Eid al-Adha', T], ['2026-05-28', 'Eid al-Adha', T], ['2026-05-29', 'Eid al-Adha', T],
      ['2026-06-16', 'Hijri New Year', T],
      ['2026-08-25', "Prophet's Birthday", T],
      ['2026-12-01', 'Commemoration Day'],
      ['2026-12-02', 'National Day'], ['2026-12-03', 'National Day'],
    ],
    2027: [
      ['2027-01-01', "New Year's Day"],
      ['2027-03-09', 'Eid al-Fitr', T], ['2027-03-10', 'Eid al-Fitr', T], ['2027-03-11', 'Eid al-Fitr', T],
      ['2027-05-15', 'Arafat Day', T], ['2027-05-16', 'Eid al-Adha', T], ['2027-05-17', 'Eid al-Adha', T], ['2027-05-18', 'Eid al-Adha', T],
      ['2027-06-06', 'Hijri New Year', T],
      ['2027-08-14', "Prophet's Birthday", T],
      ['2027-12-01', 'Commemoration Day'],
      ['2027-12-02', 'National Day'], ['2027-12-03', 'National Day'],
    ],
    2028: [
      ['2028-01-01', "New Year's Day"],
      ['2028-02-26', 'Eid al-Fitr', T], ['2028-02-27', 'Eid al-Fitr', T], ['2028-02-28', 'Eid al-Fitr', T],
      ['2028-05-04', 'Arafat Day', T], ['2028-05-05', 'Eid al-Adha', T], ['2028-05-06', 'Eid al-Adha', T], ['2028-05-07', 'Eid al-Adha', T],
      ['2028-05-25', 'Hijri New Year', T],
      ['2028-08-03', "Prophet's Birthday", T],
      ['2028-12-01', 'Commemoration Day'],
      ['2028-12-02', 'National Day'], ['2028-12-03', 'National Day'],
    ],
  },
};

// German names for the hand-made lists (the rest of the site shows English names for these countries).
export const DE_NAMES = {
  "New Year's Day": 'Neujahr',
  'Good Friday': 'Karfreitag',
  'Christmas Day': 'Weihnachten',
  'Republic Day': 'Tag der Republik',
  'Independence Day': 'Unabhängigkeitstag',
  'Independence Day & Milad-un-Nabi': 'Unabhängigkeitstag & Milad-un-Nabi',
  'Gandhi Jayanti': 'Gandhi Jayanti (Gandhis Geburtstag)',
  'National Day': 'Nationalfeiertag',
  'Commemoration Day': 'Gedenktag',
  'Hijri New Year': 'Islamisches Neujahr',
  "Prophet's Birthday": 'Geburtstag des Propheten',
  'Arafat Day': 'Arafat-Tag',
  'Eid al-Fitr': 'Zuckerfest (Eid al-Fitr)',
  'Eid al-Adha': 'Opferfest (Eid al-Adha)',
  'Id-ul-Fitr': 'Zuckerfest (Id-ul-Fitr)',
  'Id-ul-Zuha (Bakrid)': 'Opferfest (Bakrid)',
};
