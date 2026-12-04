import "server-only";

import { io } from "next/cache";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import type { PublicDeveloperProfile } from "@/types/developerProfile";

const publicProfileSelect = {
  id: true,
  displayName: true,
  professionalTitle: true,
  bio: true,
  skills: true,
  yearsOfExperience: true,
  availability: true,
  portfolioLinks: true,
} as const;

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function toPublicDeveloperProfile(profile: {
  id: string;
  displayName: string;
  professionalTitle: string;
  bio: string;
  skills: string[];
  yearsOfExperience: number;
  availability: PublicDeveloperProfile["availability"];
  portfolioLinks: string[];
}): PublicDeveloperProfile {
  return {
    id: profile.id,
    name: profile.displayName,
    title: profile.professionalTitle,
    bio: profile.bio,
    skills: profile.skills,
    yearsOfExperience: profile.yearsOfExperience,
    availability: profile.availability,
    portfolioLinks: profile.portfolioLinks,
  };
}

export const getPublicDeveloperProfiles = cache(async () => {
  await io();

  const profiles = await prisma.developerProfile.findMany({
    select: publicProfileSelect,
    orderBy: { displayName: "asc" },
  });

  return profiles.map(toPublicDeveloperProfile);
});

export const getPublicDeveloperProfile = cache(async (id: string) => {
  if (!uuidPattern.test(id)) {
    return null;
  }

  await io();

  const profile = await prisma.developerProfile.findUnique({
    where: { id },
    select: publicProfileSelect,
  });

  return profile ? toPublicDeveloperProfile(profile) : null;
});
