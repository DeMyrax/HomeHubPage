// Shared data types.

/**
 * A category groups several services under one heading.
 * @typedef {object} Category
 * @property {number} id
 * @property {string} name
 * @property {number} position - sort order, lower comes first
 */

/**
 * How the status of a service is handled. Only these three values are allowed:
 * - "on": checked regularly, green or red dot
 * - "maintenance": not checked, tile is marked as not available
 * - "off": not checked, no status at all (e.g. bookmarks and external sites)
 * @typedef {'on' | 'maintenance' | 'off'} StatusMode
 */

/**
 * A service is one tile on the dashboard.
 * @typedef {object} Service
 * @property {number} id
 * @property {string} name
 * @property {string} url
 * @property {string | null} icon - path to the icon, or null if there is none
 * @property {number} category_id - id of the category this service belongs to
 * @property {number} position - sort order within its category
 * @property {StatusMode} status_mode - whether and how the status is checked
 */

/**
 * Result of the last status check of a service.
 * @typedef {object} ServiceStatus
 * @property {boolean} online - true if something answered
 * @property {number | null} responseTime - milliseconds until the connection was open, null if offline
 */

/**
 * A category plus the number of services in it, for the categories page.
 * The "&" combines both: everything from Category, plus service_count.
 * @typedef {Category & { service_count: number }} CategoryWithCount
 */

/**
 * An icon stored on the server, for the icon picker.
 * @typedef {object} Icon
 * @property {string} name - file name without ending, e.g. "portainer"
 * @property {string} url - address of the icon, e.g. "/icons/portainer.svg"
 */

export {};