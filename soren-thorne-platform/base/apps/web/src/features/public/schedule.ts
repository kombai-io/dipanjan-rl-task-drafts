const scheduleWord = /\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun|Closed|closed)\b/g;
const dayPeriod = /(\d)(am|pm)/gi;

export function translateSchedule(text: string, word: (key: string) => string) {
  return text
    .replace(scheduleWord, word)
    .replace(
      dayPeriod,
      (_, digit: string, period: string) => digit + ' ' + word(period.toLowerCase()),
    )
    .replace(/\bfrom\b/gi, word('from'))
    .replace(/–(?=\d)/g, ' – ');
}
