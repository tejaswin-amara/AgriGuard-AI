import { expect, test } from "@playwright/test";

test.describe("AgriGuard AI E2E Critical Journeys", () => {
  test.beforeEach(async ({ page }) => {
    // Set a desktop viewport so desktop navigation bar is visible
    await page.setViewportSize({ width: 1280, height: 800 });
    // Mock API boundary for deterministic offline E2E testing
    await page.route("**/api/v1/farms", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([]),
      }),
    );
    await page.route("**/api/v1/advisories", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([]),
      }),
    );
  });

  test("has title and main dashboard heading", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/AgriGuard AI/);
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toBeVisible();
  });

  test("can navigate to farm setup and view onboarding form", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Farms", exact: true }).click();
    await expect(page).toHaveURL(/\/farm/);
    await expect(
      page.getByRole("heading", { name: /Farm Setup/i }),
    ).toBeVisible();
  });

  test("can create a farm on /farm and see it in registered farms", async ({
    page,
  }) => {
    const createdFarm = {
      id: 101,
      name: "Warangal Cotton Plot",
      location_query: "Warangal, Telangana, India",
      latitude: 17.9784,
      longitude: 79.5941,
      elevation_m: 270,
      timezone: "Asia/Kolkata",
      primary_crop: "Cotton",
      plot_identifier: "Plot #14-B",
      created_at: "2026-12-09T00:00:00Z",
      updated_at: "2026-12-09T00:00:00Z",
    };
    let farmsList: (typeof createdFarm)[] = [];

    await page.route("**/api/v1/farms", async (route) => {
      if (route.request().method() === "POST") {
        farmsList = [createdFarm];
        await route.fulfill({
          status: 201,
          contentType: "application/json",
          body: JSON.stringify(createdFarm),
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(farmsList),
      });
    });

    await page.goto("/");
    await page.getByRole("link", { name: "Farms", exact: true }).click();
    await expect(page).toHaveURL(/\/farm/);

    await page
      .getByPlaceholder("e.g. Nizamabad Cotton Field")
      .fill(createdFarm.name);
    await page
      .getByPlaceholder("e.g. Nizamabad, Telangana, India")
      .fill(createdFarm.location_query);
    await page.getByRole("button", { name: "Save Farm Plot" }).click();

    await expect(
      page.getByText(`Farm '${createdFarm.name}' created successfully!`, {
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.getByText("Registered Farms (1)", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: createdFarm.name }),
    ).toBeVisible();
  });

  test("can navigate to soil health analysis page", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Soil Health", exact: true }).click();
    await expect(page).toHaveURL(/\/soil/);
    await expect(
      page.getByRole("heading", { name: /Soil Health Analysis/i }),
    ).toBeVisible();
  });

  test("can submit soil analysis and render prediction, demo notice, and citations", async ({
    page,
  }) => {
    await page.route("**/api/v1/soil/advise", (route) =>
      route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          id: 11,
          predicted_category: "Balanced / Healthy",
          confidence: 0.91,
          model_version: "xgboost-synthetic-v1",
          is_synthetic: true,
          limitation: "Trained on synthetic NPK data; verify with lab testing.",
          farm_id: null,
          risk_context: null,
          weather_summary: null,
          citations: [
            {
              document_id: "doc-soil-1",
              title: "ICAR Soil Nutrient Management Guide",
              organization: "ICAR",
              url: "https://icar.org.in/soil-guide",
              content: "Maintain balanced NPK ratios for cotton.",
            },
          ],
          model_provenance: {
            model_name: "XGBoost Soil Classifier",
            model_version: "xgboost-synthetic-v1",
            is_demo_or_synthetic: true,
            training_data_source: "synthetic",
            limitations: "Demo only",
          },
        }),
      }),
    );

    await page.goto("/");
    await page.getByRole("link", { name: "Soil Health", exact: true }).click();
    await expect(page).toHaveURL(/\/soil/);

    await page
      .getByRole("button", { name: "Run Soil Health Analysis" })
      .click();

    await expect(
      page.getByRole("heading", { name: "Balanced / Healthy" }),
    ).toBeVisible();
    await expect(
      page.getByText("SYNTHETIC DEMO MODEL", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText(/Trained on synthetic NPK data/)).toBeVisible();
    await expect(
      page.getByText("ICAR Soil Nutrient Management Guide", { exact: true }),
    ).toBeVisible();
  });

  test("can navigate to crop disease inference page", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Crop Disease", exact: true }).click();
    await expect(page).toHaveURL(/\/disease/);
    await expect(
      page.getByRole("heading", { name: /Crop Leaf Disease Inference/i }),
    ).toBeVisible();
  });

  test("handles disease upload error (413) and success (201) paths", async ({
    page,
  }) => {
    let shouldFail = true;
    await page.route("**/api/v1/disease/analyze", (route) => {
      if (shouldFail) {
        return route.fulfill({
          status: 413,
          contentType: "application/json",
          body: JSON.stringify({
            detail: "File size exceeds maximum 10MB limit.",
          }),
        });
      }
      return route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          id: 22,
          crop: "Tomato",
          predicted_class: "Tomato Early Blight",
          confidence: null,
          model_version: "demo-mobilenet-v1",
          is_demo: true,
          limitation: "Demo CNN output; consult an agronomist.",
          farm_id: null,
          risk_context: null,
          weather_summary: null,
          citations: [
            {
              document_id: "doc-dis-1",
              title: "Tomato Early Blight Field Guide",
              organization: "State Ag Extension",
              url: "https://example.org/tomato-blight",
              content: "Remove lower infected leaves and apply copper spray.",
            },
          ],
          model_provenance: {
            model_name: "MobileNetV2 Leaf Classifier",
            model_version: "demo-mobilenet-v1",
            is_demo_or_synthetic: true,
            training_data_source: "demo",
            limitations: "Demo only",
          },
        }),
      });
    });

    await page.goto("/");
    await page.getByRole("link", { name: "Crop Disease", exact: true }).click();
    await expect(page).toHaveURL(/\/disease/);

    await page.locator('input[type="file"]').setInputFiles({
      name: "leaf.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.from("fake-jpeg-bytes"),
    });

    await page.getByRole("button", { name: "Analyze Crop Disease" }).click();
    await expect(page.getByText(/413|Failed to analyze/i)).toBeVisible();

    shouldFail = false;
    await page.getByRole("button", { name: "Analyze Crop Disease" }).click();
    await expect(
      page.getByRole("heading", { name: "Tomato Early Blight" }),
    ).toBeVisible();
    await expect(
      page.getByText("Tomato Early Blight Field Guide", { exact: true }),
    ).toBeVisible();
  });

  test("renders Hugging Face top-3 predictions and non-field-validated notice", async ({
    page,
  }) => {
    await page.route("**/api/v1/disease/analyze", (route) =>
      route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          id: 23,
          crop: "Corn",
          predicted_class: "Corn___Common_Rust",
          confidence: 0.9123,
          model_version: "wambugu71/crop_leaf_diseases_vit",
          is_demo: false,
          is_fallback: false,
          top_predictions: [
            { label: "Corn___Common_Rust", score: 0.9123 },
            { label: "Corn___Gray_Leaf_Spot", score: 0.0612 },
            { label: "Corn___Healthy", score: 0.0211 },
          ],
          limitation:
            "Not a field-validated agricultural diagnosis. Verify with a local agronomist.",
          farm_id: null,
          risk_context: null,
          weather_summary: null,
          citations: [],
          model_provenance: {
            model_name: "wambugu71/crop_leaf_diseases_vit",
            model_version: "wambugu71/crop_leaf_diseases_vit",
            inference_mode: "huggingface-inference",
            training_data: "Hugging Face Hub",
            field_validated: false,
            limitation: "Not a field-validated agricultural diagnosis.",
          },
        }),
      }),
    );

    await page.goto("/");
    await page.getByRole("link", { name: "Crop Disease", exact: true }).click();
    await expect(page).toHaveURL(/\/disease/);

    await page.locator('input[type="file"]').setInputFiles({
      name: "corn_leaf.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.from("fake-jpeg-bytes"),
    });

    await page.getByRole("button", { name: "Analyze Crop Disease" }).click();
    await expect(
      page.getByRole("heading", { name: "Corn___Common_Rust" }),
    ).toBeVisible();
    await expect(
      page.getByText("HUGGING FACE INFERENCE", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Not field-validated", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("Top Predictions")).toBeVisible();
    await expect(page.getByText("Corn___Gray_Leaf_Spot")).toBeVisible();
    await expect(page.getByText("Corn___Healthy")).toBeVisible();
  });

  test("displays rate-limit 429 message cleanly on disease analysis", async ({
    page,
  }) => {
    await page.route("**/api/v1/disease/analyze", (route) =>
      route.fulfill({
        status: 429,
        headers: {
          "Retry-After": "30",
        },
        contentType: "application/json",
        body: JSON.stringify({
          detail: "Rate limit exceeded. Try again later.",
        }),
      }),
    );

    await page.goto("/");
    await page.getByRole("link", { name: "Crop Disease", exact: true }).click();
    await expect(page).toHaveURL(/\/disease/);

    await page.locator('input[type="file"]').setInputFiles({
      name: "leaf.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.from("fake-jpeg-bytes"),
    });

    await page.getByRole("button", { name: "Analyze Crop Disease" }).click();
    await expect(page.getByRole("alert")).toContainText(
      /Rate limit exceeded.*30 seconds/i,
    );
  });

  test("can switch language in header without page errors", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/");
    const langSelect = page.locator("header select");
    await expect(langSelect).toHaveValue("en");

    await langSelect.selectOption("hi");
    await expect(langSelect).toHaveValue("hi");

    await langSelect.selectOption("te");
    await expect(langSelect).toHaveValue("te");

    expect(pageErrors).toEqual([]);
  });

  test("can navigate to advisory history page", async ({ page }) => {
    await page.goto("/");
    await page
      .getByRole("link", { name: "Advisory History", exact: true })
      .click();
    await expect(page).toHaveURL(/\/history/);
    await expect(
      page.getByRole("heading", { name: /Advisory Audit Trail/i }),
    ).toBeVisible();
  });

  test("can navigate to responsible AI governance page", async ({ page }) => {
    await page.goto("/");
    await page
      .getByRole("link", { name: "Responsible AI", exact: true })
      .click();
    await expect(page).toHaveURL(/\/responsible-ai/);
    await expect(
      page.getByRole("heading", { name: /Responsible AI/i }),
    ).toBeVisible();
  });
});
