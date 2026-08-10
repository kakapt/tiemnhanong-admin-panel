import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/vi';

dayjs.extend(relativeTime);
dayjs.locale('vi');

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
     * Relative time: "3 phút trước"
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
