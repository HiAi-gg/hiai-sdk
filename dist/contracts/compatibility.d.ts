/**
 * Machine-readable compatibility matrix across @hiai-gg/hiai-sdk,
 * @hiai-gg/hiai-ui, Project Machine wire protocol, and `webs-store/1`.
 */
export declare const SDK_COMPATIBILITY_MATRIX: Readonly<{
    sdkVersion: "1.8.0";
    projectMachineWire: "0.1.0";
    storefrontContract: "webs-store/1";
    compatibleUiRange: ">=1.8.0 <2.0.0";
    supportedApiPrefixes: Readonly<{
        legacySites: "/api/v1/sites";
        studioSites: "/api/sites";
        forms: "/api/v1/forms";
        commerce: "/api/v1/commerce";
        adminStorefront: "/api/integrations/webs/v1";
    }>;
    supportedMarkets: readonly string[];
    supportedThemeStyles: readonly string[];
}>;
export type SdkCompatibilityMatrix = typeof SDK_COMPATIBILITY_MATRIX;
