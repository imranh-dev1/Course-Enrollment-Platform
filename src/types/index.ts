export type Role = "STUDENT" | "INSTRUCTOR" | "ADMIN";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  isBlocked: boolean;
  avatarUrl?: string | null;
  createdAt?: string;
};

export type Category = {
  id: string;
  name: string;
};

export type Course = {
  id: string;
  title: string;
  description: string;
  price: string | number;
  thumbnailUrl?: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  createdAt: string;
  updatedAt: string;
  category?: Category;
  instructor?: { id: string; name: string; email?: string };
  lessons?: Array<
    Pick<Lesson, "id" | "title" | "position"> &
      Partial<Pick<Lesson, "content" | "videoUrl" | "courseId">>
  >;
  _count?: { lessons: number; enrollments: number };
};

export type Lesson = {
  id: string;
  title: string;
  content: string;
  videoUrl?: string | null;
  position: number;
  courseId: string;
  createdAt?: string;
  updatedAt?: string;
};

export type Enrollment = {
  id: string;
  studentId: string;
  courseId: string;
  status: "PENDING" | "PAID" | "APPROVED" | "COMPLETED" | "CANCELLED";
  createdAt: string;
  updatedAt: string;
  student?: { id: string; name: string; email: string };
  course?: {
    id: string;
    title: string;
    price?: string | number;
    instructorId?: string;
    instructor?: { id: string; name: string };
  };
  payment?: {
    id: string;
    amount: string | number;
    currency: string;
    status: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
  } | null;
};

export type Payment = {
  id: string;
  enrollmentId: string;
  studentId: string;
  amount: string | number;
  currency: string;
  status: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
  createdAt: string;
  student?: { id: string; name: string; email: string };
  enrollment?: {
    id: string;
    status: string;
    course?: { id: string; title: string };
  };
};

export type PaginationMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type Paginated<T> = {
  items: T[];
  meta: PaginationMeta;
};

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};
