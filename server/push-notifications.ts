type PushMessage = { to: string; title: string; body: string; sound: string; channelId: string; priority: "high"; data: { url: string }; richContent?: { image: string } };

export async function sendSchoolBroadcast(tokens: string[], input: { body: string; imageUrl?: string; url?: string }) {
  const messages: PushMessage[] = tokens.map((to) => ({ to, title: "مدرسة إيسن الابتدائية", body: input.body, sound: "school_notification.wav", channelId: "school-news", priority: "high", data: { url: input.url || "/(tabs)" }, ...(input.imageUrl ? { richContent: { image: input.imageUrl } } : {}) }));
  let accepted = 0; let failed = 0;
  for (let index = 0; index < messages.length; index += 100) {
    const response = await fetch("https://exp.host/--/api/v2/push/send", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(messages.slice(index, index + 100)) });
    const payload = await response.json().catch(() => null) as { data?: Array<{ status?: string }> } | null;
    if (!response.ok) throw new Error(`تعذر الوصول لخدمة الإشعارات (${response.status})`);
    for (const ticket of payload?.data ?? []) ticket.status === "ok" ? accepted++ : failed++;
  }
  return { total: messages.length, accepted, failed };
}
