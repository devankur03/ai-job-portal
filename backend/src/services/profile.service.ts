import { prisma } from '../config/database';
import { UpdateProfileInput } from '../validators';
import { NotFoundError } from '../utils/errors';
import { uploadToS3, deleteFromS3, getSignedDownloadUrl } from '../config/s3';
import { v4 as uuidv4 } from 'uuid';

export async function getProfile(userId: string) {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
        },
      },
    },
  });

  if (!profile) {
    throw new NotFoundError('Profile not found');
  }

  return profile;
}

export async function updateProfile(userId: string, input: UpdateProfileInput) {
  const profile = await prisma.profile.findUnique({
    where: { userId },
  });

  if (!profile) {
    throw new NotFoundError('Profile not found');
  }

  const updatedProfile = await prisma.profile.update({
    where: { userId },
    data: {
      bio: input.bio,
      skills: input.skills,
      experience: input.experience,
      education: input.education,
      phone: input.phone,
      location: input.location,
      linkedinUrl: input.linkedinUrl || null,
      githubUrl: input.githubUrl || null,
      portfolioUrl: input.portfolioUrl || null,
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
        },
      },
    },
  });

  return updatedProfile;
}

export async function uploadResume(
  userId: string,
  file: Express.Multer.File
): Promise<{ resumeUrl: string }> {
  const profile = await prisma.profile.findUnique({
    where: { userId },
  });

  if (!profile) {
    throw new NotFoundError('Profile not found');
  }

  if (profile.resumeKey) {
    await deleteFromS3(profile.resumeKey);
  }

  const fileExtension = file.originalname.split('.').pop();
  const key = `resumes/${userId}/${uuidv4()}.${fileExtension}`;

  const resumeUrl = await uploadToS3(key, file.buffer, file.mimetype);

  await prisma.profile.update({
    where: { userId },
    data: {
      resumeUrl,
      resumeKey: key,
    },
  });

  return { resumeUrl };
}

export async function getResumeDownloadUrl(userId: string): Promise<string> {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    select: { resumeKey: true },
  });

  if (!profile || !profile.resumeKey) {
    throw new NotFoundError('Resume not found');
  }

  return getSignedDownloadUrl(profile.resumeKey);
}

export async function deleteResume(userId: string): Promise<void> {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    select: { resumeKey: true },
  });

  if (!profile || !profile.resumeKey) {
    throw new NotFoundError('Resume not found');
  }

  await deleteFromS3(profile.resumeKey);

  await prisma.profile.update({
    where: { userId },
    data: {
      resumeUrl: null,
      resumeKey: null,
      aiScore: null,
      aiAnalysis: undefined,
    },
  });
}
