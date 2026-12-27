const MILLISECONDS_PER_HOUR = 3_600_000;

const LOCAL_HOUR_FORMAT = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Ljubljana",
    hour: "2-digit",
    hourCycle: "h23",
});

// Vrne trenutek, ko se v Sloveniji začne dan z datumom LLLL-MM-DD, po potrebi zamaknjen za dayOffset dni.
export function getStartOfLocalDay(date: string, dayOffset = 0): Date {
    const utcMidnight = new Date(`${date}T00:00:00Z`);
    utcMidnight.setUTCDate(utcMidnight.getUTCDate() + dayOffset);

    // ob polnoči UTC je lokalna ura enaka zamiku; ura se premakne šele ob 1.00 UTC
    const offsetHours = Number(LOCAL_HOUR_FORMAT.format(utcMidnight));
    return new Date(utcMidnight.getTime() - offsetHours * MILLISECONDS_PER_HOUR);
}
