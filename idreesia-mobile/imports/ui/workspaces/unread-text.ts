/** What an unread badge says. Discussion counts stop at 100, so "99+". */
export const unreadText = (count: number) => (count > 99 ? '99+' : count);
