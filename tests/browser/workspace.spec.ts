import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
async function login(
  page: import("@playwright/test").Page,
  email = "admin@devdesk.local",
) {
  await page.goto("/");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill("DevDeskDemo!2026");
  await page.getByRole("button", { name: "Vào không gian làm việc" }).click();
  await expect(
    page.getByRole("heading", { name: /một ngày hiệu quả/ }),
  ).toBeVisible();
}
test("create, assign, resolve, comment and inspect audit history", async ({
  page,
}) => {
  await login(page);
  await page.getByRole("button", { name: "Tạo yêu cầu", exact: true }).click();
  await page
    .getByLabel("Tiêu đề", { exact: true })
    .fill("Không truy cập được máy in phòng họp");
  await page
    .getByLabel("Mô tả vấn đề")
    .fill("Tôi đã kiểm tra kết nối Wi-Fi nhưng máy in vẫn báo mất kết nối.");
  await page.getByRole("button", { name: "Gửi yêu cầu", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Không truy cập được máy in phòng họp" }),
  ).toBeVisible();
  await page
    .getByLabel("Chuyển trạng thái", { exact: true })
    .selectOption("progress");
  await expect(page.getByText(/Bản 2/)).toBeVisible();
  await page
    .getByLabel("Nội dung phản hồi")
    .fill("Đang kiểm tra kết nối với máy in.");
  await page.getByRole("button", { name: "Gửi phản hồi", exact: true }).click();
  await expect(
    page.getByText("Đang kiểm tra kết nối với máy in.", { exact: true }),
  ).toBeVisible();
  await page
    .getByLabel("Chuyển trạng thái", { exact: true })
    .selectOption("resolved");
  await page
    .getByRole("button", { name: "Lịch sử xử lý", exact: true })
    .click();
  await expect(page.getByText(/Cập nhật: resolved/)).toBeVisible();
});
test("requester has no staff controls or internal notes; mobile fits viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page, "user@devdesk.local");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await page.getByRole("button", { name: "Mở DD-1", exact: true }).click();
  await expect(
    page.getByLabel("Chuyển trạng thái", { exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByText(
      "Kiểm tra cấu hình VPN phía gateway trước khi thay đổi thiết bị người dùng.",
      { exact: true },
    ),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Đóng cửa sổ" }).click();
  await page.getByRole("button", { name: "Mở menu" }).click();
  await expect(
    page.getByRole("button", { name: "Thành viên", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Đăng xuất", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Chào mừng trở lại." }),
  ).toBeVisible();
});
test("primary workspace and ticket dialog accessibility", async ({ page }) => {
  await login(page);
  const workspace = await new AxeBuilder({ page }).analyze();
  expect(workspace.violations).toEqual([]);
  await page.getByRole("button", { name: /Yêu cầu hỗ trợ/ }).click();
  await page.getByRole("button", { name: "Mở DD-1", exact: true }).click();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
});
test("AI preview requires confirmation; suggested reply only fills the draft", async ({
  page,
}) => {
  await page.route("**/api/auth/login", async (route) => {
    const response = await route.fetch();
    const data = await response.json();
    await route.fulfill({ response, json: { ...data, aiEnabled: true } });
  });
  let calls = 0;
  await page.route("**/api/tickets/*/assist", async (route) => {
    calls++;
    await route.fulfill({
      json: {
        summary: "Gợi ý từ provider giả lập",
        category: "network",
        priority: "high",
        reply: "Bạn vui lòng kiểm tra kết nối mạng.",
      },
    });
  });
  await login(page);
  await page.getByRole("button", { name: /Yêu cầu hỗ trợ/ }).click();
  await page.getByRole("button", { name: "Mở DD-1", exact: true }).click();
  await page.getByRole("button", { name: /Xem dữ liệu trước khi gửi/ }).click();
  expect(calls).toBe(0);
  await page
    .getByRole("button", { name: "Đồng ý gửi cho AI", exact: true })
    .click();
  await expect(
    page.getByText("Gợi ý từ provider giả lập", { exact: true }),
  ).toBeVisible();
  expect(calls).toBe(1);
  await page
    .getByRole("button", { name: "Đưa vào ô phản hồi", exact: true })
    .click();
  await expect(page.getByLabel("Nội dung phản hồi")).toHaveValue(
    "Bạn vui lòng kiểm tra kết nối mạng.",
  );
  await expect(
    page
      .locator(".comment")
      .getByText("Bạn vui lòng kiểm tra kết nối mạng.", { exact: true }),
  ).toHaveCount(0);
});
