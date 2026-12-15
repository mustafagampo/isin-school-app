/** يقارن الإصدارات الرقمية بصيغة مثل 1.0.0 دون الاعتماد على منصة التشغيل. */
export function isVersionOlder(currentVersion: string, minimumVersion: string): boolean {
  const current = currentVersion.split(".").map((part) => Number.parseInt(part, 10) || 0);
  const minimum = minimumVersion.split(".").map((part) => Number.parseInt(part, 10) || 0);
  const length = Math.max(current.length, minimum.length);
  for (let index = 0; index < length; index += 1) {
    const currentPart = current[index] ?? 0;
    const minimumPart = minimum[index] ?? 0;
    if (currentPart !== minimumPart) return currentPart < minimumPart;
  }
  return false;
}
