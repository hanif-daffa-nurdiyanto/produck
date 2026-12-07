// Only messages created by the runner are safe to print; raw SDK errors can expose configuration.
class SeedError extends Error {}

export { SeedError };
