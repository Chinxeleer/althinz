// @barba/core's package.json points "types" at a missing path; re-export the real declarations.
declare module '@barba/core' {
	export * from '@barba/core/dist/core/src/src/index';
	export { default } from '@barba/core/dist/core/src/src/index';
}
