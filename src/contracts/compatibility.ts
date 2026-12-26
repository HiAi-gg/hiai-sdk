/**
 * Machine-readable compatibility matrix across @hiai-gg/hiai-sdk,
 * @hiai-gg/hiai-ui, Project Machine wire protocol, and `webs-store/1`.
 */

export const SDK_COMPATIBILITY_MATRIX = Object.freeze({
	sdkVersion: '1.8.0',
	projectMachineWire: '0.1.0',
	storefrontContract: 'webs-store/1',
	compatibleUiRange: '>=1.8.0 <2.0.0',
	supportedApiPrefixes: Object.freeze({
		legacySites: '/api/v1/sites',
		studioSites: '/api/sites',
		forms: '/api/v1/forms',
		commerce: '/api/v1/commerce',
		adminStorefront: '/api/integrations/webs/v1',
	}),
	supportedMarkets: Object.freeze(['eu', 'gb', 'ca', 'us', 'br']),
	supportedThemeStyles: Object.freeze([
		'hiai',
		'glass',
		'material',
		'minimal',
		'brutal',
		'editorial',
		'cyber',
		'pop',
		'chamfer',
		'clay',
		'wire',
	]),
});

export type SdkCompatibilityMatrix = typeof SDK_COMPATIBILITY_MATRIX;
