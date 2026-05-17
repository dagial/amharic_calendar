/** @odoo-module **/

// Source adapted from ethiopian-calendar-new/index.ts.
// Odoo browser assets need plain JavaScript, so TypeScript annotations are removed.

const JD_EPOCH_OFFSET_AMETE_MIHRET = 1724220;
const JD_OFFSET = 1;

function gregToJDN(year, month, day) {
    const a = Math.floor((14 - month) / 12);
    const y = year + 4800 - a;
    const m = month + 12 * a - 3;

    return (
        day +
        Math.floor((153 * m + 2) / 5) +
        365 * y +
        Math.floor(y / 4) -
        Math.floor(y / 100) +
        Math.floor(y / 400) -
        32045
    );
}

function jdnToGreg(jdn) {
    const a = jdn + 32044;
    const b = Math.floor((4 * a + 3) / 146097);
    const c = a - Math.floor((146097 * b) / 4);
    const d = Math.floor((4 * c + 3) / 1461);
    const e = c - Math.floor((1461 * d) / 4);
    const m = Math.floor((5 * e + 2) / 153);
    const day = e - Math.floor((153 * m + 2) / 5) + 1;
    const month = m + 3 - 12 * Math.floor(m / 10);
    const year = b * 100 + d - 4800 + Math.floor(m / 10);

    return { year, month, day };
}

function ethToJDN(year, month, day) {
    const leapDays = Math.floor((year - 1) / 4);
    const daysInYear = 30 * (month - 1) + (day - 1);

    return JD_EPOCH_OFFSET_AMETE_MIHRET + 365 * (year - 1) + leapDays + daysInYear;
}

export function isEthiopianLeapYear(year) {
    return (year - 2015) % 4 === 0;
}

function jdnToEth(jdn) {
    const r = jdn - JD_EPOCH_OFFSET_AMETE_MIHRET;
    const year = Math.floor((r + 366) / 365.25);
    const newYearJDN = ethToJDN(year, 1, 1);
    const daysPassed = jdn - newYearJDN;

    if (daysPassed < 0) {
        return jdnToEth(jdn - 1);
    }

    const leap = isEthiopianLeapYear(year);
    const maxDays = leap ? 366 : 365;

    if (daysPassed >= maxDays) {
        return jdnToEth(jdn + 1);
    }

    if (daysPassed < 30 * 12) {
        return {
            year,
            month: Math.floor(daysPassed / 30) + 1,
            day: (daysPassed % 30) + 1,
        };
    }

    const day = daysPassed - 30 * 12 + 1;
    const maxPagumeDays = leap ? 6 : 5;
    if (day > maxPagumeDays) {
        throw new Error(`Invalid Pagume day: ${day} (max is ${maxPagumeDays})`);
    }

    return { year, month: 13, day };
}

export function toGregorian(ethYear, ethMonth, ethDay) {
    const jdnEth = ethToJDN(ethYear, ethMonth, ethDay);
    const jdnGreg = jdnEth + JD_OFFSET;
    return jdnToGreg(jdnGreg);
}

export function toEthiopian(gregYear, gregMonth, gregDay) {
    const jdnGreg = gregToJDN(gregYear, gregMonth, gregDay);
    const jdnEth = jdnGreg - JD_OFFSET;
    return jdnToEth(jdnEth);
}

export function luxonToEthiopian(date) {
    return toEthiopian(date.year, date.month, date.day);
}

export function ethiopianToLuxon(DateTime, year, month, day, baseDate = DateTime.local()) {
    return baseDate.set(toGregorian(year, month, day));
}

export default {
    toGregorian,
    toEthiopian,
    isEthiopianLeapYear,
};
