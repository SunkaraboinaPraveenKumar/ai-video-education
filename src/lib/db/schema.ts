import { pgTable, serial, varchar, integer, json, timestamp, text } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 255 }).unique().notNull(),
  credits: integer("credits").default(2),
});

export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }).notNull(),
  courseId: varchar("course_id", { length: 255 }).unique().notNull(),
  courseName: varchar("course_name", { length: 255 }).notNull(),
  courseDescription: text("course_description"),
  userInput: text("user_input").notNull(),
  type: varchar("type", { length: 50 }).notNull(),
  courseLayout: json("course_layout").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const chapterContentSlides = pgTable("chapter_content_slides", {
  id: serial("id").primaryKey(),
  courseId: varchar("course_id", { length: 255 }).notNull(),
  chapterId: varchar("chapter_id", { length: 255 }).notNull(),
  slideId: varchar("slide_id", { length: 255 }).notNull(),
  slideIndex: integer("slide_index").notNull(),
  audioFileName: varchar("audio_file_name", { length: 255 }),
  narration: json("narration").notNull(),
  html: text("html").notNull(),
  revealData: text("reveal_data"),
  audioFileUrl: text("audio_file_url"),
  caption: json("caption"),
  createdAt: timestamp("created_at").defaultNow(),
});
