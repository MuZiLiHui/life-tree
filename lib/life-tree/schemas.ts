import { z } from "zod"

export const ProfileSchema = z.object({
  name: z.string().min(1).max(40),
  birthday: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  origin: z.string().min(1).max(40),
  career: z.string().min(1).max(40),
  avatar: z.string().url().optional().or(z.literal("")),
})

export const InitTreeSchema = z.object({
  treeName: z.string().min(1).max(40).optional(),
})

export const UpdateTreeSchema = z.object({
  treeName: z.string().min(1).max(40),
})

export const DailyGrowthSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  sleepHours: z.number().min(0).max(16).optional(),
  sportMinutes: z.number().int().min(0).max(600).optional(),
  readingMinutes: z.number().int().min(0).max(600).optional(),
  wealthAction: z.enum(["NONE", "TRACKED", "SAVED", "INVESTED", "EARNED"]).optional(),
  sleepScore: z.number().int().min(0).max(100).optional(),
  sportScore: z.number().int().min(0).max(100).optional(),
  readingScore: z.number().int().min(0).max(100).optional(),
  wealthScore: z.number().int().min(0).max(100).optional(),
}).refine((value) => {
  const hasMetrics = value.sleepHours !== undefined && value.sportMinutes !== undefined && value.readingMinutes !== undefined && value.wealthAction !== undefined
  const hasScores = value.sleepScore !== undefined && value.sportScore !== undefined && value.readingScore !== undefined && value.wealthScore !== undefined
  return hasMetrics || hasScores
}, {
  message: "需要提供生活数据或成长分数。",
})

export const LifeEventSchema = z.object({
  eventType: z.enum(["CAREER", "FAMILY", "EDUCATION", "TRAVEL", "HEALTH", "WEALTH", "RELATIONSHIP", "ACHIEVEMENT", "OTHER"]),
  title: z.string().min(1).max(80),
  description: z.string().max(400).optional().or(z.literal("")),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
})

export const WeeklyGoalSchema = z.object({
  targetSleepHours: z.number().min(0).max(84),
  targetSportMinutes: z.number().int().min(0).max(3000),
  targetReadingMinutes: z.number().int().min(0).max(3000),
  targetWealthActions: z.number().int().min(0).max(21),
})
