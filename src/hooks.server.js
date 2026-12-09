import { startStatusChecks } from '#lib/server/status.js';

// Runs once when the server starts
/** @type {import('@sveltejs/kit/hooks').ServerInit} */
export async function init() {
    startStatusChecks();
}