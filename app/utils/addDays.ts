export const subDays = (date: Date, days: number) =>
    new Date(date.getTime() - days * 86400000);
