import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/vi'; // Optional: Import Vietnamese locale

// Extend dayjs with the relative time plugin (e.g., "2 hours ago")
dayjs.extend(relativeTime);

/**
 * Global Date Formatting Utilities
 */
export const dateUtils = {
  /**
   * Standard format: 18/12/2025 14:30
   */
  formatStandard(date) {
    if (!date) return '-';
    return dayjs(date).format('DD/MM/YYYY HH:mm');
  },

  /**
   * Date only: 18/12/2025
   */
  formatDateOnly(date) {
    if (!date) return '-';
    return dayjs(date).format('DD/MM/YYYY');
  },

  /**
   * Relative time: "3 minutes ago" or "Yesterday at 2:00 PM"
   */
  formatRelative(date) {
    if (!date) return '-';
    return dayjs(date).fromNow();
  },

  /**
   * Precise timestamp for tooltips
   */
  formatFull(date) {
    if (!date) return '-';
    return dayjs(date).format('YYYY-MM-DD HH:mm:ss');
  }
};

export default dateUtils;
