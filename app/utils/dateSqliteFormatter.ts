export function dateSqliteFormatter(date:Date){
    return date.toISOString().replace('T', ' ').replace('Z', '');
}