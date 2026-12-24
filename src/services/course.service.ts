import { api } from "@/lib/api";
import type { ApiResponse, Category, Course, Lesson, Paginated } from "@/types";

export type CourseListResponse = {
  items: Course[];
  meta: Paginated<Course>["meta"];
};

export type CourseFilters = {
  search?: string;
  categoryId?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  page?: string;
  limit?: string;
};

export type CourseInput = {
  title: string;
  description: string;
  price: number;
  thumbnailUrl?: string;
  categoryId: string;
  status?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
};

export type LessonInput = {
  title: string;
  content: string;
  videoUrl?: string;
  position: number;
};

export async function getCategories() {
  return api<ApiResponse<{ categories: Category[] }>>("/categories");
}

export async function getCourses(filters: CourseFilters = {}) {
  return api<ApiResponse<CourseListResponse>>("/courses", {
    query: filters,
  });
}

export async function getCourseById(id: string) {
  return api<ApiResponse<{ course: Course }>>(`/courses/${id}`);
}

export async function getMyCourses(filters: CourseFilters = {}) {
  return api<ApiResponse<CourseListResponse>>("/courses/mine", {
    query: filters,
  });
}

export async function createCourse(input: CourseInput) {
  return api<ApiResponse<{ course: Course }>>("/courses", {
    method: "POST",
    body: input,
  });
}

export async function updateCourse(id: string, input: Partial<CourseInput>) {
  return api<ApiResponse<{ course: Course }>>(`/courses/${id}`, {
    method: "PATCH",
    body: input,
  });
}

export async function deleteCourse(id: string) {
  return api<ApiResponse<{ id: string }>>(`/courses/${id}`, {
    method: "DELETE",
  });
}

export async function getCourseLessons(courseId: string) {
  return api<ApiResponse<{ lessons: Lesson[] }>>(
    `/courses/${courseId}/lessons`,
  );
}

export async function createLesson(courseId: string, input: LessonInput) {
  return api<ApiResponse<{ lesson: Lesson }>>(`/courses/${courseId}/lessons`, {
    method: "POST",
    body: input,
  });
}

export async function updateLesson(id: string, input: Partial<LessonInput>) {
  return api<ApiResponse<{ lesson: Lesson }>>(`/lessons/${id}`, {
    method: "PATCH",
    body: input,
  });
}

export async function deleteLesson(id: string) {
  return api<ApiResponse<{ id: string }>>(`/lessons/${id}`, {
    method: "DELETE",
  });
}
