/** @odoo-module **/

import { DateTimePicker } from "@web/core/datetime/datetime_picker";
import { isInRange, today } from "@web/core/l10n/dates";
import { localization } from "@web/core/l10n/localization";
import { _t } from "@web/core/l10n/translation";
import { patch } from "@web/core/utils/patch";
import {
    ethiopianToLuxon,
    isEthiopianLeapYear,
    luxonToEthiopian,
} from "./ethiopian_calendar_new";

const { DateTime } = luxon;

const DAYS_PER_WEEK = 7;
const WEEKS_PER_MONTH = 6;
const GRID_COUNT = 10;
const GRID_MARGIN = 1;

const AMHARIC_MONTHS = {
    1: "መስከረም",
    2: "ጥቅምት",
    3: "ኅዳር",
    4: "ታኅሣሥ",
    5: "ጥር",
    6: "የካቲት",
    7: "መጋቢት",
    8: "ሚያዝያ",
    9: "ግንቦት",
    10: "ሰኔ",
    11: "ሐምሌ",
    12: "ነሐሴ",
    13: "ጳጉሜ",
};

const AMHARIC_WEEKDAYS = {
    1: ["ሰኞ", "ሰኞ", "ሰ"],
    2: ["ማክሰኞ", "ማክሰኞ", "ማ"],
    3: ["ረቡዕ", "ረቡዕ", "ረ"],
    4: ["ሐሙስ", "ሐሙስ", "ሐ"],
    5: ["ዓርብ", "ዓርብ", "ዓ"],
    6: ["ቅዳሜ", "ቅዳሜ", "ቅ"],
    7: ["እሁድ", "እሁድ", "እ"],
};

function numberRange(min, max) {
    return [...Array(max - min)].map((_, i) => i + min);
}

function isAmharicPicker(picker) {
    return picker.state.calendarLanguage === "amharic";
}

function getStartOfWeek(date) {
    const { weekStart } = localization;
    return date.set({ weekday: date.weekday < weekStart ? weekStart - 7 : weekStart });
}

function getStartOfDecade(year) {
    return Math.floor(year / 10) * 10;
}

function getStartOfCentury(year) {
    return Math.floor(year / 100) * 100;
}

function daysInEthiopianMonth(year, month) {
    return month === 13 ? (isEthiopianLeapYear(year) ? 6 : 5) : 30;
}

function addEthiopianMonths(ethiopianDate, months) {
    const totalMonths = ethiopianDate.year * 13 + ethiopianDate.month - 1 + months;
    const year = Math.floor(totalMonths / 13);
    const month = (totalMonths % 13) + 1;
    const day = Math.min(ethiopianDate.day, daysInEthiopianMonth(year, month));
    return { year, month, day };
}

function addEthiopianYears(ethiopianDate, years) {
    const year = ethiopianDate.year + years;
    const day = Math.min(ethiopianDate.day, daysInEthiopianMonth(year, ethiopianDate.month));
    return { year, month: ethiopianDate.month, day };
}

function ethiopianToDateTime(ethiopianDate, baseDate = DateTime.local()) {
    return ethiopianToLuxon(
        DateTime,
        ethiopianDate.year,
        ethiopianDate.month,
        ethiopianDate.day,
        baseDate
    );
}

function getEthiopianMonthStart(year, month, baseDate) {
    return ethiopianToDateTime({ year, month, day: 1 }, baseDate).startOf("day");
}

function getEthiopianMonthEnd(year, month, baseDate) {
    const day = daysInEthiopianMonth(year, month);
    return ethiopianToDateTime({ year, month, day }, baseDate).endOf("day");
}

function getEthiopianYearStart(year, baseDate) {
    return getEthiopianMonthStart(year, 1, baseDate);
}

function getEthiopianYearEnd(year, baseDate) {
    return getEthiopianMonthEnd(year, 13, baseDate);
}

function toDateItem({ date, label, range, isOutOfRange = false, isValid = true, extraClass = "" }) {
    return {
        id: date.toISODate(),
        includesToday: isInRange(today(), range),
        isOutOfRange,
        isValid,
        label: String(label),
        range,
        extraClass,
    };
}

function getEthiopianDayOfYear({ month, day }) {
    return 30 * (month - 1) + day;
}

function getEthiopianWeekNumber(date) {
    const ethiopianDate = luxonToEthiopian(date);
    return Math.ceil(getEthiopianDayOfYear(ethiopianDate) / DAYS_PER_WEEK);
}

function toWeekItem(weekDayItems) {
    return {
        number: getEthiopianWeekNumber(weekDayItems[3].range[0]),
        days: weekDayItems,
    };
}

function getEthiopianTitle(date, { additionalMonth } = {}) {
    const ethiopianDate = luxonToEthiopian(date);
    const titles = [`${AMHARIC_MONTHS[ethiopianDate.month]} ${ethiopianDate.year}`];
    if (additionalMonth) {
        const next = addEthiopianMonths(ethiopianDate, 1);
        titles.push(`${AMHARIC_MONTHS[next.month]} ${next.year}`);
    }
    return titles;
}

function getEthiopianDayItems(
    date,
    { additionalMonth, maxDate, minDate, showWeekNumbers, isDateValid, dayCellClass }
) {
    const focusedEthiopianDate = luxonToEthiopian(date);
    const displayedMonths = [focusedEthiopianDate];
    if (additionalMonth) {
        displayedMonths.push(addEthiopianMonths(focusedEthiopianDate, 1));
    }

    const lastWeeks = [];
    let shouldAddLastWeek = false;

    const monthItems = displayedMonths.map((ethiopianDate, index) => {
        const monthStart = getEthiopianMonthStart(
            ethiopianDate.year,
            ethiopianDate.month,
            date
        );
        const monthEnd = getEthiopianMonthEnd(ethiopianDate.year, ethiopianDate.month, date);
        const weeks = [];
        let startOfNextWeek = getStartOfWeek(monthStart);

        for (let w = 0; w < WEEKS_PER_MONTH; w++) {
            const weekDayItems = [];
            for (let d = 0; d < DAYS_PER_WEEK; d++) {
                const day = startOfNextWeek.plus({ day: d });
                const dayEthiopianDate = luxonToEthiopian(day);
                const isOutOfRange =
                    dayEthiopianDate.year !== ethiopianDate.year ||
                    dayEthiopianDate.month !== ethiopianDate.month;
                const range = [day, day.endOf("day")];
                const dayItem = toDateItem({
                    date: day,
                    label: dayEthiopianDate.day,
                    range,
                    isOutOfRange,
                    isValid: isInRange(range, [minDate, maxDate]) && isDateValid?.(day),
                    extraClass: dayCellClass?.(day) || "",
                });
                weekDayItems.push(dayItem);
                if (d === DAYS_PER_WEEK - 1) {
                    startOfNextWeek = day.plus({ day: 1 });
                }
                if (w === WEEKS_PER_MONTH - 1) {
                    shouldAddLastWeek ||= !dayItem.isOutOfRange;
                }
            }

            const weekItem = toWeekItem(weekDayItems);
            if (w === WEEKS_PER_MONTH - 1) {
                lastWeeks.push(weekItem);
            } else {
                weeks.push(weekItem);
            }
        }

        const daysOfWeek = weeks[0].days.map((day) => AMHARIC_WEEKDAYS[day.range[0].weekday]);
        if (showWeekNumbers) {
            daysOfWeek.unshift(["#", _t("Week numbers"), "#"]);
        }

        return {
            id: `__ethiopian_month__${index}`,
            number: ethiopianDate.month,
            daysOfWeek,
            weeks,
        };
    });

    if (shouldAddLastWeek) {
        for (let i = 0; i < monthItems.length; i++) {
            monthItems[i].weeks.push(lastWeeks[i]);
        }
    }

    return monthItems;
}

function getEthiopianMonthItems(date, { maxDate, minDate }) {
    const { year } = luxonToEthiopian(date);
    return numberRange(1, 14).map((month) => {
        const start = getEthiopianMonthStart(year, month, date);
        const end = getEthiopianMonthEnd(year, month, date);
        return toDateItem({
            date: start,
            label: AMHARIC_MONTHS[month],
            range: [start, end],
            isValid: isInRange([start, end], [minDate, maxDate]),
        });
    });
}

function getEthiopianYearItems(date, { maxDate, minDate }) {
    const { year } = luxonToEthiopian(date);
    const startOfDecade = getStartOfDecade(year);
    return numberRange(-GRID_MARGIN, GRID_COUNT + GRID_MARGIN).map((index) => {
        const ethiopianYear = startOfDecade + index;
        const start = getEthiopianYearStart(ethiopianYear, date);
        const end = getEthiopianYearEnd(ethiopianYear, date);
        return toDateItem({
            date: start,
            label: ethiopianYear,
            range: [start, end],
            isOutOfRange: index < 0 || index >= GRID_COUNT,
            isValid: isInRange([start, end], [minDate, maxDate]),
        });
    });
}

function getEthiopianDecadeItems(date, { maxDate, minDate }) {
    const { year } = luxonToEthiopian(date);
    const startOfCentury = getStartOfCentury(year);
    return numberRange(-GRID_MARGIN, GRID_COUNT + GRID_MARGIN).map((index) => {
        const startYear = startOfCentury + index * 10;
        const start = getEthiopianYearStart(startYear, date);
        const end = getEthiopianYearEnd(startYear + 9, date);
        return toDateItem({
            date: start,
            label: startYear,
            range: [start, end],
            isOutOfRange: index < 0 || index >= GRID_COUNT,
            isValid: isInRange([start, end], [minDate, maxDate]),
        });
    });
}

const ETHIOPIAN_PRECISION_LEVELS = new Map()
    .set("days", {
        mainTitle: _t("Select month"),
        nextTitle: _t("Next month"),
        prevTitle: _t("Previous month"),
        step: { ethiopianMonths: 1 },
        getTitle: getEthiopianTitle,
        getItems: getEthiopianDayItems,
    })
    .set("months", {
        mainTitle: _t("Select year"),
        nextTitle: _t("Next year"),
        prevTitle: _t("Previous year"),
        step: { ethiopianYears: 1 },
        getTitle: (date) => String(luxonToEthiopian(date).year),
        getItems: getEthiopianMonthItems,
    })
    .set("years", {
        mainTitle: _t("Select decade"),
        nextTitle: _t("Next decade"),
        prevTitle: _t("Previous decade"),
        step: { ethiopianYears: 10 },
        getTitle: (date) => {
            const start = getStartOfDecade(luxonToEthiopian(date).year);
            return `${start - 1} - ${start + 10}`;
        },
        getItems: getEthiopianYearItems,
    })
    .set("decades", {
        mainTitle: _t("Select century"),
        nextTitle: _t("Next century"),
        prevTitle: _t("Previous century"),
        step: { ethiopianYears: 100 },
        getTitle: (date) => {
            const start = getStartOfCentury(luxonToEthiopian(date).year);
            return `${start - 10} - ${start + 100}`;
        },
        getItems: getEthiopianDecadeItems,
    });

function moveEthiopianFocusDate(date, step, direction) {
    const ethiopianDate = luxonToEthiopian(date);
    let nextEthiopianDate = ethiopianDate;
    if (step.ethiopianMonths) {
        nextEthiopianDate = addEthiopianMonths(ethiopianDate, direction * step.ethiopianMonths);
    } else if (step.ethiopianYears) {
        nextEthiopianDate = addEthiopianYears(ethiopianDate, direction * step.ethiopianYears);
    }
    return ethiopianToDateTime(nextEthiopianDate, date);
}

patch(DateTimePicker.prototype, {
    setup() {
        super.setup(...arguments);
        this.state.calendarLanguage = "english";
    },

    get activePrecisionLevel() {
        if (this.state?.calendarLanguage === "amharic") {
            return ETHIOPIAN_PRECISION_LEVELS.get(this.state.precision);
        }
        return super.activePrecisionLevel;
    },

    setCalendarLanguage(language) {
        this.state.calendarLanguage = language;
        this.shouldAdjustFocusDate = true;
        this.adjustFocus(this.values, this.props.focusedDateIndex);
    },

    next(ev) {
        if (!isAmharicPicker(this)) {
            return super.next(...arguments);
        }
        ev.preventDefault();
        this.state.focusDate = this.clamp(
            moveEthiopianFocusDate(this.state.focusDate, this.activePrecisionLevel.step, 1)
        );
    },

    previous(ev) {
        if (!isAmharicPicker(this)) {
            return super.previous(...arguments);
        }
        ev.preventDefault();
        this.state.focusDate = this.clamp(
            moveEthiopianFocusDate(this.state.focusDate, this.activePrecisionLevel.step, -1)
        );
    },
});
