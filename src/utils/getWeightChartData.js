export function getWeightChartData(records, period) {
    const today = new Date();
    today.setHours(12, 0, 0, 0);

    const getDateString = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };

    const sortedRecords = records
        .map(record => ({
            id: record.id,
            date: record.date,
            weight: Number(record.weight),
        }))
        .filter(record =>
            record.date &&
            Number.isFinite(record.weight)
        )
        .sort((a, b) => a.date.localeCompare(b.date));

    console.log(sortedRecords);

    const getAverage = (items) => {
        if (!items.length) return null;

        const total = items.reduce(
            (sum, item) => sum + item.weight,
            0
        );

        return Number((total / items.length).toFixed(1));
    };

    const getRecordsForRange = (start, end) => {
        return sortedRecords.filter(record =>
            record.date >= getDateString(start) &&
            record.date <= getDateString(end)
        );
    };

    // 1 WEEK: daily measurements
    if (period === '1W') {
        const result = [];

        for (let day = 6; day >= 0; day--) {
            const date = new Date(today);
            date.setDate(today.getDate() - day);

            const dateString = getDateString(date);

            // Use the latest measurement if there are multiple on the same day
            const dayRecords = sortedRecords.filter(
                record => record.date === dateString
            );

            result.push({
                value: dayRecords.length
                    ? dayRecords[dayRecords.length - 1].weight
                    : null,
                label: dateString,
            });
        }

        return result;
    }

    // 1 MONTH: actual measurement closest to each target date
    if (period === '1M') {
        const result = [];

        for (let day = 0; day < 30; day += 4) {
            const target = new Date(today);
            target.setDate(today.getDate() - (29 - day));

            const targetString = getDateString(target);

            const closest = sortedRecords
                .filter(record => {
                    const difference = Math.abs(
                        new Date(`${record.date}T12:00:00`).getTime() -
                        target.getTime()
                    );

                    return difference <= 2 * 86400000;
                })
                .sort((a, b) => {
                    const diffA = Math.abs(
                        new Date(`${a.date}T12:00:00`).getTime() -
                        target.getTime()
                    );
                    const diffB = Math.abs(
                        new Date(`${b.date}T12:00:00`).getTime() -
                        target.getTime()
                    );

                    return diffA - diffB;
                })[0];

            result.push({
                value: closest ? closest.weight : null,
                label: targetString,
            });
        }

        return result;
    }

    // 3 MONTHS: weekly averages
    if (period === '3M') {
        const result = [];

        for (let week = 12; week >= 0; week--) {
            const end = new Date(today);
            end.setDate(today.getDate() - week * 7);

            const start = new Date(end);
            start.setDate(end.getDate() - 6);

            const weekRecords = getRecordsForRange(start, end);

            result.push({
                value: weekRecords.length >= 2
                    ? getAverage(weekRecords)
                    : weekRecords.length === 1
                        ? weekRecords[0].weight
                        : null,
                label: getDateString(end),
            });
        }

        return result;
    }

    // 1 YEAR: monthly averages
    if (period === '1Y') {
        const result = [];

        for (let month = 11; month >= 0; month--) {
            const date = new Date(
                today.getFullYear(),
                today.getMonth() - month,
                1,
                12
            );

            const start = new Date(
                date.getFullYear(),
                date.getMonth(),
                1,
                12
            );

            const end = new Date(
                date.getFullYear(),
                date.getMonth() + 1,
                0,
                12
            );

            const monthRecords = getRecordsForRange(start, end);

            result.push({
                value: getAverage(monthRecords),
                label: getDateString(start),
            });
        }

        return result;
    }

    return [];
}
