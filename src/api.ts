export type User = {
  id: number;
  name: string;
  email: string;
  role: "admin" | "agent" | "requester";
  active: boolean;
};
export type Ticket = {
  id: number;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  requester_id: number;
  requester_name: string;
  assignee_id: number | null;
  assignee_name: string | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
  version: number;
  comments?: Comment[];
  events?: Event[];
};
export type Comment = {
  id: number;
  author_name: string;
  body: string;
  internal: number;
  created_at: string;
};
export type Event = {
  id: number;
  actor_name: string;
  message: string;
  created_at: string;
};
export type Auth = {
  user: User;
  csrf: string;
  aiEnabled: boolean;
  demo: boolean;
};
let csrf = "";
export const setCSRF = (value: string) => {
  csrf = value;
};
export async function api<T>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const response = await fetch("/api" + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(csrf ? { "x-csrf-token": csrf } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(40000),
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.error || "Không thể xử lý yêu cầu.");
  return result;
}
export const categories: Record<string, string> = {
  hardware: "Phần cứng",
  software: "Phần mềm",
  network: "Mạng & kết nối",
  account: "Tài khoản",
  other: "Khác",
};
export const priorities: Record<string, string> = {
  low: "Thấp",
  medium: "Trung bình",
  high: "Cao",
  urgent: "Khẩn cấp",
};
export const statuses: Record<string, string> = {
  open: "Mới tiếp nhận",
  progress: "Đang xử lý",
  waiting: "Chờ phản hồi",
  resolved: "Đã giải quyết",
  closed: "Đã đóng",
};
export const transitions: Record<string, string[]> = {
  open: ["progress"],
  progress: ["waiting", "resolved"],
  waiting: ["progress", "resolved"],
  resolved: ["closed", "progress"],
  closed: ["open"],
};
export const date = (s: string) =>
  new Date(s).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
export const roleLabel = {
  admin: "Quản trị viên",
  agent: "Kỹ thuật viên",
  requester: "Người gửi yêu cầu",
};
