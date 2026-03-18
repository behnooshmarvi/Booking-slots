function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function simulateServerAction(): Promise<void> {
  await delay(600);
}