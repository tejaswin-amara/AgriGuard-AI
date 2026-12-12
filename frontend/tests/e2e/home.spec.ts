import { expect, type Page, type Route, test } from "@playwright/test";

const farm = {
  id: 101,
  name: "Warangal Cotton Plot",
  location_query: "Warangal, Telangana, India",
  latitude: 17.9784,
  longitude: 79.5941,
  elevation_m: 270,
  timezone: "Asia/Kolkata",
  primary_crop: "Cotton",
  plot_identifier: "Plot 14-B",
  created_at: "2026-12-09T00:00:00Z",
  updated_at: "2026-12-09T00:00:00Z",
};

const health = {
  status: "healthy",
  service: "AgriGuard AI Platform",
  version: "2.0.0",
  degraded_required_providers: [],
};

async function mockBase(page: Page, farms: unknown[] = []) {
  await page.route("**/api/v1/health", (route: Route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(health),
    }),
  );
  await page.route("**/api/v1/farms", (route: Route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(farms),
    }),
  );
  await page.route("**/api/v1/advisories**", (route: Route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([]),
    }),
  );
}

test.describe("AgriGuard AI critical journeys", () => {
  test("renders the dashboard empty state only after a successful empty farm response", async ({
    page,
  }) => {
    await mockBase(page);
    await page.goto("/");
    await expect(page).toHaveTitle(/AgriGuard AI/);
    await expect(
      page.getByRole("heading", {
        name: "See the field before you step into it.",
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Start with one farm plot" }),
    ).toBeVisible();
    await expect(page.getByText("API status")).toBeVisible();
  });

  test("keeps dashboard data state separate from a farm API failure", async ({
    page,
  }) => {
    await page.route("**/api/v1/health", (route) =>
      route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ detail: "offline" }),
      }),
    );
    await page.route("**/api/v1/farms", (route) =>
      route.fulfill({
        status: 502,
        contentType: "application/json",
        body: JSON.stringify({ detail: "backend unavailable" }),
      }),
    );
    await page.goto("/");
    await expect(page.getByRole("alert")).toContainText("status code 502");
    await expect(
      page.getByRole("heading", { name: "Start with one farm plot" }),
    ).not.toBeVisible();
    await expect(page.getByText("Retry")).toBeVisible();
  });

  test("validates blank soil measurements before submitting", async ({
    page,
  }) => {
    await mockBase(page);
    await page.goto("/soil");
    await page.getByRole("button", { name: "Run soil analysis" }).click();
    await expect(page.getByRole("alert")).toContainText("nitrogen is required");
    await expect(page).toHaveURL(/\/soil/);
  });

  test("supports All Farms and individual advisory filters", async ({
    page,
  }) => {
    await mockBase(page, [farm]);
    await page.goto("/history");
    const selector = page.getByLabel("Filter by farm");
    await expect(selector).toBeVisible();
    await expect(selector.locator("option").first()).toHaveText("All farms");
    await selector.selectOption(String(farm.id));
    await expect(selector).toHaveValue(String(farm.id));
    await selector.selectOption("");
    await expect(selector).toHaveValue("");
  });

  test("keeps environmental provider failures partial and navigable", async ({
    page,
  }) => {
    await mockBase(page, [farm]);
    await page.route("**/api/v1/weather**", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          temperature_c: 28,
          forecast: [],
          provenance: {
            provider_name: "Weather",
            data_quality: "WEATHER_MODEL",
            freshness: "fresh",
          },
        }),
      }),
    );
    await page.route("**/api/v1/climate**", (route) =>
      route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ detail: "climate unavailable" }),
      }),
    );
    await page.goto("/insights");
    await expect(page.getByText(/Some sources are unavailable/)).toBeVisible();
    await expect(page.getByRole("tab", { name: "Weather" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  test("releases a selected disease preview when a new file replaces it", async ({
    page,
  }) => {
    await mockBase(page);
    await page.goto("/disease");
    await page.locator('input[type="file"]').setInputFiles({
      name: "leaf-a.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.from("a"),
    });
    await expect(page.getByAltText("Selected crop leaf preview")).toBeVisible();
    await page.locator('input[type="file"]').setInputFiles({
      name: "leaf-b.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.from("b"),
    });
    await expect(page.getByText("leaf-b.jpg")).toBeVisible();
  });

  test("updates visible navigation labels when switching to Hindi and Telugu", async ({
    page,
  }) => {
    await mockBase(page);
    await page.goto("/");
    const language = page.locator("select.language-select");
    await language.selectOption("hi");
    await expect(
      page.getByRole("link", { name: "अवलोकन" }).first(),
    ).toBeVisible();
    await language.selectOption("te");
    await expect(
      page.getByRole("link", { name: "అవలోకనం" }).first(),
    ).toBeVisible();
  });

  test("keeps mobile navigation links named for assistive technology", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await mockBase(page);
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Farm plots" })).toBeVisible();
    await expect(page.locator("body")).toHaveCSS("overflow-x", "visible");
  });
});
