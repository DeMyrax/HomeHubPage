import { connect } from 'node:net';
import { getServices } from './db.js';

/** @typedef {import('#lib/types.js').ServiceStatus} ServiceStatus */

const CHECK_INTERVAL = 60 * 1000; // check all services every 60 seconds
const TIMEOUT = 3000; // a service that doesn't answer within 3 seconds counts as offline

/**
 * Last known status of each checked service. Key: service id.
 * Services in maintenance or with status check "off" are not in here.
 * Only kept in memory: after a restart, the first check runs right away anyway.
 * @type {Map<number, ServiceStatus>}
 */
const statuses = new Map();

/**
 * Checks whether something answers at the address and port of a URL,
 * and measures how long it took until the connection was open.
 * Only opens a connection and closes it again, so it also works for
 * services with self-signed HTTPS certificates.
 * @param {string} url - e.g. "http://192.168.0.10:8080"
 * @returns {Promise<ServiceStatus>}
 */
export async function checkService(url) {
    // Result for every case in which nothing answers
    /** @type {ServiceStatus} */
    const offline = { online: false, responseTime: null };

    let address;
    try {
        address = new URL(url);
    } catch {
        return offline; // not a valid address at all
    }

    // No port in the address? Then the browser's default: 443 for https, 80 for http
    const port = Number(address.port) || (address.protocol === 'https:' ? 443 : 80);
    // IPv6 addresses are written in brackets in URLs ("[::1]"), but connect() wants them without
    const host = address.hostname.replace(/^\[|\]$/g, '');

    // connect() reports its result through events, not with "await".
    // A Promise turns those events into a single answer we can await.
    return new Promise((resolve) => {
        // performance.now() works like a stopwatch: milliseconds since the server started.
        // The difference between two readings is the time that passed in between.
        const start = performance.now();
        const socket = connect({ host, port, timeout: TIMEOUT });

        socket.once('connect', () => {
            // Math.round: whole milliseconds are precise enough
            const responseTime = Math.round(performance.now() - start);
            socket.destroy(); // we only wanted to know if it answers, close right away
            resolve({ online: true, responseTime });
        });
        socket.once('timeout', () => {
            socket.destroy();
            resolve(offline);
        });
        socket.once('error', () => {
            socket.destroy();
            resolve(offline);
        });
    });
}

/** Checks all services at once and remembers the results. */
async function checkAllServices() {
    try {
        // Only services with status check "on". Maintenance and "off" are skipped completely.
        const services = getServices().filter((service) => service.status_mode === 'on');

        // Start all checks at the same time instead of one after another,
        // then wait until every single one has an answer
        const results = await Promise.all(services.map((service) => checkService(service.url)));

        statuses.clear(); // forget services that were deleted or switched off in the meantime
        services.forEach((service, index) => statuses.set(service.id, results[index]));
    } catch (error) {
        // An error here must not stop the server, just report it in the terminal
        console.error('Status check failed:', error);
    }
}

/**
 * Starts checking all services every 60 seconds (and once right now).
 * Safe to call more than once: an older timer is stopped first.
 */
export function startStatusChecks() {
    // During development, server code is reloaded on every save. Without this,
    // every reload would start one more timer. globalThis survives reloads,
    // so the timer is stored there and the old one can be stopped.
    const shared = /** @type {{ homehubStatusTimer?: ReturnType<typeof setInterval> }} */ (globalThis);
    clearInterval(shared.homehubStatusTimer);

    checkAllServices();
    shared.homehubStatusTimer = setInterval(checkAllServices, CHECK_INTERVAL);
    
    // unref(): this timer alone must not keep the program running. Without it, the server
    // could not shut down when Docker stops the container (e.g. for an update), and Docker
    // would kill it after 10 seconds instead.
    shared.homehubStatusTimer.unref();
}

/**
 * The last known status of all checked services, for sending to the page.
 * @returns {Record<number, ServiceStatus>} e.g. { 1: { online: true, responseTime: 4 } }
 */
export function getStatuses() {
    return Object.fromEntries(statuses);
}