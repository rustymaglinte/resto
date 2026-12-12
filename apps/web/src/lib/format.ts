// Date/time formatting for the admin screens. Always Philippine time, whatever the device's zone.
const zone = 'Asia/Manila';

/** "7:05 PM" */
export const timeFmt = new Intl.DateTimeFormat('en-PH', { timeStyle: 'short', timeZone: zone });
/** "Dec 12, 2026, 7:05 PM" */
export const stampFmt = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short', timeZone: zone });
