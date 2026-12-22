export const getAvatarUrl = (photoURL, fallbackName = "User") => {
  const fallbackUrl = `https://api.dicebear.com/9.x/fun-emoji/svg?seed=${encodeURIComponent(
    fallbackName
  )}`;

  if (!photoURL || typeof photoURL !== "string") {
    return fallbackUrl;
  }

  const url = photoURL.trim();

  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    return fallbackUrl;
  }

  // Detect duplicated/malformed URLs
  const dicebearCount = (url.match(/api\.dicebear\.com/g) || []).length;

  if (
    url.includes("https://https://") ||
    url.includes("https://http://") ||
    dicebearCount > 1
  ) {
    return fallbackUrl;
  }

  return url;
};