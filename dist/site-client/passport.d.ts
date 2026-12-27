import { type PassportAnalyticsEvent, type PassportTimeframe, type ShareDisclosure, type ShareFormat, type ShareTheme } from '../contracts/passport';
import { type FetchImpl } from './http';
export interface PassportFetchOptions {
    apiBase: string;
    fetch?: FetchImpl;
}
export declare function createPassportClient(opts: PassportFetchOptions): {
    geo(q: string): Promise<unknown>;
    me(timeframe?: PassportTimeframe): Promise<unknown>;
    year(year: number): Promise<unknown>;
    createVisit(body: Record<string, unknown>): Promise<unknown>;
    updateVisit(id: string, body: Record<string, unknown>): Promise<unknown>;
    deleteVisit(id: string): Promise<unknown>;
    setRating(body: Record<string, unknown>): Promise<unknown>;
    respondSuggestion(id: string, accept: boolean): Promise<unknown>;
    createShare(body: {
        format: ShareFormat;
        theme?: ShareTheme;
        timeframe: PassportTimeframe;
        disclosure: ShareDisclosure;
        displayName?: string;
    }): Promise<unknown>;
    getShare(token: string): Promise<unknown>;
    createPoll(body: Record<string, unknown>): Promise<unknown>;
    getPoll(token: string): Promise<unknown>;
    votePoll(token: string, optionId: string): Promise<unknown>;
    publicProfile(username: string): Promise<unknown>;
    destination(slug: string): Promise<unknown>;
};
export type PassportClient = ReturnType<typeof createPassportClient>;
export type { PassportAnalyticsEvent };
