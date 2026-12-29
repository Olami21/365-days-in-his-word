declare module "web-push" {
  export function setVapidDetails(subject: string, publicKey: string, privateKey: string): void;
  export function sendNotification(
    subscription: unknown,
    payload?: string,
    options?: { timeout?: number }
  ): Promise<unknown>;
}
