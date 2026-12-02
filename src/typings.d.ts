// workaround for ES2022 target, angular does not support ES2025 in the version we use
interface RegExpConstructor {
    escape(str: string): string;
}
