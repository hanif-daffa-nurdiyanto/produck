const formatCmsDate = (value: string) => new Intl.DateTimeFormat("id-ID", {
  day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta",
}).format(new Date(value));

export { formatCmsDate };
