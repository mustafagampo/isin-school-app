import { Linking } from "react-native";

export const schoolServiceUrls = {
  admin: "https://isinschools.org/admin/login.php",
  jobs: "https://isinschools.org/job_application.php",
  support: "https://isinschools.org/support.php",
  store: "https://store.isinschools.org",
  website: "https://isinschools.org/index.php",
  map: "https://maps.app.goo.gl/UwoUZKY2FbSkmgWq9",
} as const;

export type EmbeddedSchoolService = "admin" | "jobs" | "support";

export function schoolServiceKeyForUrl(url: string): EmbeddedSchoolService | null {
  if (url === schoolServiceUrls.admin) return "admin";
  if (url === schoolServiceUrls.jobs) return "jobs";
  if (url === schoolServiceUrls.support) return "support";
  return null;
}

type SocialProfile = {
  appUrl: string;
  webUrl: string;
};

const socialProfiles = {
  facebook: {
    appUrl: "fb://facewebmodal/f?href=https://www.facebook.com/isin2020",
    webUrl: "https://www.facebook.com/isin2020",
  },
  instagram: {
    appUrl: "instagram://user?username=isin_schools",
    webUrl: "https://www.instagram.com/isin_schools",
  },
  youtube: {
    appUrl: "vnd.youtube://www.youtube.com/@isin.school",
    webUrl: "https://www.youtube.com/@isin.school",
  },
} as const satisfies Record<string, SocialProfile>;

export type SocialPlatform = keyof typeof socialProfiles;

export async function openSchoolSocial(platform: SocialPlatform) {
  const profile = socialProfiles[platform];
  try {
    const canOpenApp = await Linking.canOpenURL(profile.appUrl);
    await Linking.openURL(canOpenApp ? profile.appUrl : profile.webUrl);
  } catch {
    await Linking.openURL(profile.webUrl);
  }
}
