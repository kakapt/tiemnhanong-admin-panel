const ASSET_URL = import.meta.env.VITE_ASSET_URL || import.meta.env.ASSET_URL;
const API_URL = import.meta.env.VITE_API_URL;

/**
 * Origin where uploaded files live (server fs now, S3/Cloudinary later).
 * Prefer the dedicated ASSET_URL env; if absent, fall back to the origin of
 * VITE_API_URL (strip any API prefix such as /api/v1).
 */
const IMAGE_BASE = (() => {
    if (ASSET_URL) {
        return ASSET_URL.replace(/\/$/, '');
    }
    try {
        const { protocol, host } = new URL(API_URL || '');
        return `${protocol}//${host}`;
    } catch {
        return API_URL || '';
    }
})();

/**
 * Builds a working URL for an image stored by the backend.
 *
 * The backend serves uploaded files at the asset origin, keeping the stored
 * path as-is (e.g. "/public/uploads/xxx.png" ->
 * "http://localhost:3000/public/uploads/xxx.png"). Absolute URLs pass through
 * unchanged.
 */
export const imageUtils = {
    getImageUrl(url) {
        if (!url) return '';
        if (/^https?:\/\//i.test(url)) return url;
        if (/^\/\//.test(url)) return url;
        if (url.startsWith('/')) return `${IMAGE_BASE}${url}`;
        return url;
    }
};

export default imageUtils;