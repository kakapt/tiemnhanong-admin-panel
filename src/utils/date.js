import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/vi'; // Import Vietnamese locale

// Extend dayjs with the relative time plugin (e.g., "2 giờ trước")
dayjs.extend(relativeTime);

// Use Vietnamese locale for relative time formatting
dayjs.locale('vi');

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
    },

    /**
     * Formats a date string to "DD/MM/YYYY HH:mm"
     */
    formatDateTime(dateString) {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }).format(date);
    }
};

export default dateUtils;
