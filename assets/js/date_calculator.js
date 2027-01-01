// _assets/js/date_calculator.js

/**
 * Calculate Easter Sunday for a given year using the Meeus/Jones/Butcher algorithm
 * @param {number} year - The year to calculate Easter for
 * @return {Date} Easter Sunday date
 */
function calculateEaster(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1; // 0-based month
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  
  return new Date(year, month, day);
}

/**
 * Calculate the nth weekday of a month
 * @param {number} year - The year
 * @param {number} month - The month (0-11)
 * @param {number} dayOfWeek - Day of week (0-6, where 0 is Sunday)
 * @param {number} n - Which occurrence (1-5 for first-fifth, negative for last/second-to-last/etc.)
 * @return {Date} The calculated date
 */
function getNthDayOfMonth(year, month, dayOfWeek, n) {
  const firstDay = new Date(year, month, 1);
  const firstDayOfWeek = firstDay.getDay();
  
  let dayOfMonth = 1 + (dayOfWeek - firstDayOfWeek + 7) % 7;
  
  // If n is negative, calculate from the end of the month
  if (n < 0) {
    const lastDay = new Date(year, month + 1, 0).getDate();
    let lastOccurrence = dayOfMonth;
    
    // Find the last occurrence of this day in the month
    while (lastOccurrence + 7 <= lastDay) {
      lastOccurrence += 7;
    }
    
    // Count back from the last occurrence
    // n = -1 means last, n = -2 means second-to-last, etc.
    const targetOccurrence = lastOccurrence + (n + 1) * 7;
    
    return new Date(year, month, targetOccurrence);
  } else {
    // Positive n: calculate from the beginning of the month
    // If n is 5 or greater, find the last occurrence (legacy behavior)
    if (n >= 5) {
      const lastDay = new Date(year, month + 1, 0).getDate();
      let lastOccurrence = dayOfMonth;
      
      while (lastOccurrence + 7 <= lastDay) {
        lastOccurrence += 7;
      }
      
      return new Date(year, month, lastOccurrence);
    } else {
      // Adjust to the nth occurrence
      dayOfMonth += (n - 1) * 7;
      return new Date(year, month, dayOfMonth);
    }
  }
}

/**
 * Calculate Election Day (Tuesday after first Monday in November)
 * @param {number} year - The year to calculate for
 * @return {Date} Election Day date
 */
function calculateElectionDay(year) {
  // Find the first Monday in November
  const firstMonday = getNthDayOfMonth(year, 10, 1, 1); // Month 10 = November, day 1 = Monday
  
  // Election Day is the next day (Tuesday)
  const electionDay = new Date(firstMonday);
  electionDay.setDate(firstMonday.getDate() + 1);
  
  return electionDay;
}

/**
 * Calculate date relative to Thanksgiving
 * @param {number} year - The year to calculate for
 * @param {number} daysAfter - Days after Thanksgiving
 * @return {Date} The calculated date
 */
function calculateThanksgivingRelative(year, daysAfter) {
  const thanksgiving = getNthDayOfMonth(year, 10, 4, 4); // 4th Thursday of November
  const result = new Date(thanksgiving);
  result.setDate(thanksgiving.getDate() + daysAfter);
  return result;
}

/**
 * Calculate Advent Sundays (works backwards from Christmas)
 * @param {number} year - The year to calculate for
 * @param {number} week - Which Sunday (1-4, where 4 is closest to Christmas)
 * @return {Date} The specified Advent Sunday
 */
function calculateAdventSunday(year, week) {
  // Christmas is always December 25
  const christmas = new Date(year, 11, 25); // Month 11 = December
  const christmasDayOfWeek = christmas.getDay(); // 0 = Sunday, 6 = Saturday
  
  // Fourth Sunday of Advent is the Sunday on or before Christmas
  let fourthSunday;
  if (christmasDayOfWeek === 0) {
    // Christmas is Sunday, so Fourth Sunday of Advent IS Christmas
    fourthSunday = christmas;
  } else {
    // Go back to the previous Sunday
    fourthSunday = new Date(christmas);
    fourthSunday.setDate(christmas.getDate() - christmasDayOfWeek);
  }
  
  // Calculate the requested Sunday by going back 7 days per week
  const targetSunday = new Date(fourthSunday);
  targetSunday.setDate(fourthSunday.getDate() - (4 - week) * 7);
  
  return targetSunday;
}

/**
 * Calculate Feast of the Holy Family
 * @param {number} year - The year to calculate for
 * @return {Date} The date of Holy Family
 */
function calculateHolyFamily(year) {
  const christmas = new Date(year, 11, 25);
  const christmasDayOfWeek = christmas.getDay();
  
  if (christmasDayOfWeek === 0) {
    // Christmas is Sunday - Holy Family is Friday, December 30
    return new Date(year, 11, 30);
  } else {
    // Find the Sunday after Christmas (the Sunday within the Octave)
    const daysUntilSunday = (7 - christmasDayOfWeek);
    const holyFamily = new Date(christmas);
    holyFamily.setDate(christmas.getDate() + daysUntilSunday);
    
    return holyFamily;
  }
}

/**
 * Calculate Epiphany (US transferred observance)
 * @param {number} year - The year to calculate for
 * @return {Date} The date of Epiphany
 */
function calculateEpiphany(year) {
  // Epiphany is the Sunday between January 2-8
  // (First Sunday after January 1)
  const jan1 = new Date(year, 0, 1);
  const jan1DayOfWeek = jan1.getDay();
  
  // Find the next Sunday after January 1
  let daysUntilSunday;
  if (jan1DayOfWeek === 0) {
    // January 1 is Sunday, so next Sunday is January 8
    daysUntilSunday = 7;
  } else {
    daysUntilSunday = 7 - jan1DayOfWeek;
  }
  
  const epiphany = new Date(jan1);
  epiphany.setDate(jan1.getDate() + daysUntilSunday);
  
  return epiphany;
}

/**
 * Calculate Baptism of the Lord
 * @param {number} year - The year to calculate for
 * @return {Date} The date of Baptism of the Lord
 */
function calculateBaptismOfLord(year) {
  const epiphany = calculateEpiphany(year);
  const epiphanyDate = epiphany.getDate();
  
  if (epiphanyDate <= 6) {
    // Epiphany is January 2-6, so Baptism is the following Sunday
    const baptism = new Date(epiphany);
    baptism.setDate(epiphany.getDate() + 7);
    return baptism;
  } else {
    // Epiphany is January 7 or 8, so Baptism is the next day (Monday)
    const baptism = new Date(epiphany);
    baptism.setDate(epiphany.getDate() + 1);
    return baptism;
  }
}

/**
 * Parse a rule and calculate the actual date
 * @param {string} rule - The rule string (e.g., "easter-40", "first-monday-september")
 * @param {number} year - The year to calculate for
 * @return {Date|null} The calculated date or null if rule is invalid
 */
function calculateDateFromRule(rule, year) {
  // Election Day (special case)
  if (rule === "first-tuesday-november-after-first-monday") {
    return calculateElectionDay(year);
  }

  // Thanksgiving-relative dates (special case), e.g. "thanksgiving+4" or "thanksgiving-1"
  const thanksgivingMatch = rule.match(/^thanksgiving([+-])(\d+)$/);
  if (thanksgivingMatch) {
    const days = parseInt(thanksgivingMatch[2]);
    return calculateThanksgivingRelative(year, thanksgivingMatch[1] === '-' ? -days : days);
  }

  // Advent Sundays (special case)
  const adventMatch = rule.match(/^advent-(\d+)$/);
  if (adventMatch) {
    const week = parseInt(adventMatch[1]);
    if (week >= 1 && week <= 4) {
      return calculateAdventSunday(year, week);
    }
    return null;
  }

  // Christ the King: last Sunday of the liturgical year (Sunday before Advent 1)
  if (rule === "christ-the-king") {
    const christTheKing = calculateAdventSunday(year, 1);
    christTheKing.setDate(christTheKing.getDate() - 7);
    return christTheKing;
  }

  // Christmas season feasts (special cases)
  if (rule === "holy-family") {
    return calculateHolyFamily(year);
  }
  
  if (rule === "epiphany") {
    return calculateEpiphany(year);
  }
  
  if (rule === "baptism-of-lord") {
    return calculateBaptismOfLord(year);
  }
  
  // Easter-based rules
  if (rule.startsWith('easter')) {
  const easterDate = calculateEaster(year);
  const match = rule.match(/easter([+-])(\d+)/);
  
  if (match) {
    const operator = match[1];
    const days = parseInt(match[2]);
    
    const resultDate = new Date(easterDate);
    if (operator === '+') {
      resultDate.setDate(easterDate.getDate() + days);
    } else {
      resultDate.setDate(easterDate.getDate() - days);
    }
    
    return resultDate;
  }
  
  return easterDate; // Just Easter itself
}
  
  // Nth day of month rules (e.g., "first-monday-september")
  const nthDayMatch = rule.match(/^(first|second|third|fourth|fifth|last|second-to-last|third-to-last)-(sunday|monday|tuesday|wednesday|thursday|friday|saturday)-(january|february|march|april|may|june|july|august|september|october|november|december)$/);
  
  if (nthDayMatch) {
    const ordinals = {
      'first': 1,
      'second': 2,
      'third': 3,
      'fourth': 4,
      'fifth': 5,
      'last': -1,        // Negative numbers indicate "from the end"
      'second-to-last': -2,
      'third-to-last': -3
    };
    
    const days = {
      'sunday': 0,
      'monday': 1,
      'tuesday': 2,
      'wednesday': 3,
      'thursday': 4,
      'friday': 5,
      'saturday': 6
    };
    
    const months = {
      'january': 0,
      'february': 1,
      'march': 2,
      'april': 3,
      'may': 4,
      'june': 5,
      'july': 6,
      'august': 7,
      'september': 8,
      'october': 9,
      'november': 10,
      'december': 11
    };
    
    const n = ordinals[nthDayMatch[1]];
    const dayOfWeek = days[nthDayMatch[2]];
    const month = months[nthDayMatch[3]];
    
    return getNthDayOfMonth(year, month, dayOfWeek, n);
  }
  
  return null; // Invalid rule
}

/**
 * Format date as MM-DD string (e.g., "12-25" for December 25)
 * @param {Date} date - The date to format
 * @return {string} Formatted date string
 */
function formatDateMMDD(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${month}-${day}`;
}

/**
 * A song entry is usable only once it has a track and a songId; blank
 * placeholders in either data file are skipped.
 * @param {Object} song - An entry from daily_song.yml or relative_songs.yml
 * @return {boolean}
 */
function isPlayableSong(song) {
  return !!(song && song.track && song.songId);
}

/**
 * Find the song of the day. A filled-in relative_songs.yml entry whose rule
 * lands on this date wins over daily_song.yml; if several do, the one later
 * in the file wins (same as relative_dates.yml).
 * @param {Date} date - The day to look up (its local month/day/year are used)
 * @param {Array} dailySongs - Entries from _data/daily_song.yml
 * @param {Array} relativeSongs - Entries from _data/relative_songs.yml
 * @return {Object|null} The song, or null if the day has none
 */
function findSongForDate(date, dailySongs, relativeSongs) {
  const dateKey = formatDateMMDD(date);
  let relativeSong = null;

  (relativeSongs || []).forEach(item => {
    if (!item.rule || !isPlayableSong(item)) return;
    const ruleDate = calculateDateFromRule(item.rule, date.getFullYear());
    if (ruleDate && formatDateMMDD(ruleDate) === dateKey) {
      relativeSong = item;
    }
  });

  if (relativeSong) return relativeSong;

  const fixedSong = (dailySongs || []).find(s => s.date === dateKey);
  return isPlayableSong(fixedSong) ? fixedSong : null;
}

/**
 * Whether the site (which builds in Pacific time, see _config.yml) would
 * publish a post yet. A date with no time means midnight Pacific.
 * @param {string} frontMatter - The post's raw front matter
 * @param {string} filename - The post's file name (YYYY-MM-DD-slug.md)
 * @param {Date} [now] - The moment to judge from
 * @return {boolean}
 */
function isPostPublished(frontMatter, filename, now = new Date()) {
  const match = frontMatter.match(/^date:[ \t]*["']?([^"'#\r\n]+)/m);
  const value = (match ? match[1] : filename.slice(0, 10)).trim();

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    // en-CA formats as YYYY-MM-DD
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(now);
    return value <= today;
  }

  // A time with no offset is read as UTC, as Jekyll's YAML parser does
  const hasOffset = /(Z|[+-]\d{1,2}(:?\d{2})?)$/.test(value);
  const iso = value.replace(/^(\d{4}-\d{2}-\d{2}) +/, '$1T').replace(/ +(?=[Z+-])/, '')
    .replace(/([+-]\d{2})(\d{2})$/, '$1:$2');
  const instant = new Date(hasOffset ? iso : `${iso}Z`);
  return Number.isNaN(instant.getTime()) || instant <= now;
}

// Let the GitHub Actions bots (Node) reuse these; browsers ignore this.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    calculateEaster,
    calculateDateFromRule,
    formatDateMMDD,
    isPlayableSong,
    findSongForDate,
    isPostPublished
  };
}
