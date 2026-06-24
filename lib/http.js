import { request as undiciRequest } from 'undici';

/**
 * @typedef {object} PodiumHttpClientRequestOptions
 * @property {'GET' | 'HEAD' | 'POST' | 'PUT' | 'DELETE' | 'CONNECT' | 'OPTIONS' | 'TRACE' | 'PATCH'} method
 * @property {boolean} [json]
 * @property {boolean} [rejectUnauthorized]
 * @property {boolean} [follow]
 * @property {number} [timeout]
 * @property {object} [query]
 * @property {import('http').IncomingHttpHeaders} [headers]
 * @property {(info: { statusCode: number; headers: Record<string, string | string[]>; }) => void} [onInfo]
 */

export default class HTTP {
    /**
     * @param {object} [options]
     * @param {import('undici').Dispatcher} [options.dispatcher] Undici dispatcher for connection pooling
     * @param {typeof undiciRequest} [options.requestFn] Custom request function (for testing)
     */
    constructor(options = {}) {
        this.requestFn = options.requestFn || undiciRequest;
        this.dispatcher = options.dispatcher || undefined;
    }

    /**
     * @param {string} url
     * @param {PodiumHttpClientRequestOptions} options
     * @returns {Promise<Pick<import('undici').Dispatcher.ResponseData, 'statusCode' | 'headers' | 'body'>>}
     */
    async request(url, options) {
        const abortController = new AbortController();

        const timeoutId = setTimeout(() => {
            abortController.abort();
        }, options.timeout || 1000);

        try {
            const { statusCode, headers, body } = await this.requestFn(
                new URL(url),
                {
                    ...options,
                    signal: abortController.signal,
                    dispatcher: this.dispatcher,
                },
            );
            return { statusCode, headers, body };
        } finally {
            clearTimeout(timeoutId);
        }
    }
}
