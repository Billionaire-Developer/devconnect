import type { PublicDeveloperProfile } from "@/types/developerProfile";

export function filterPublicDeveloperProfiles(
  profiles: PublicDeveloperProfile[],
  skill: string,
): PublicDeveloperProfile[] {
  if (!skill || skill === "All") {
    return profiles;
  }

  return profiles.filter((profile) => profile.skills.includes(skill));
}
