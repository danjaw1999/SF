function pad(value) {
    return String(value).padStart(2, '0');
}

// Returns "dd.mm.yyyy hh:mm" in the browser's time zone, or '' for an invalid date.
export function formatDateTime(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) {
        return '';
    }
    return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()} `
        + `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fullName(contact) {
    return `${contact.firstName} ${contact.lastName}`.trim();
}
