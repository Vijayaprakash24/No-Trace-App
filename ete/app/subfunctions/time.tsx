export const formatLastSeen = (lastSeen: string) => {
  const last = new Date(lastSeen);
  const now = new Date();

  const isToday =
    last.getDate() === now.getDate() &&
    last.getMonth() === now.getMonth() &&
    last.getFullYear() === now.getFullYear();

  const yesterday = new Date();
  yesterday.setDate(now.getDate() - 1);

  const isYesterday =
    last.getDate() === yesterday.getDate() &&
    last.getMonth() === yesterday.getMonth() &&
    last.getFullYear() === yesterday.getFullYear();

  const time = last.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (isToday) {
    return `Last seen today at ${time}`;
  }

  if (isYesterday) {
    return `Last seen yesterday at ${time}`;
  }

  const date = last.toLocaleDateString();

  return `Last seen ${date} at ${time}`;
};
