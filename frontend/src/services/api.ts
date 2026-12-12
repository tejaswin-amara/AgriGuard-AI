import axios from "axios";
import type {
  AdvisoryDetailResponse,
  AdvisoryGenerateRequest,
  AdvisoryGenerateResponse,
  AirQualityData,
  BiodiversityData,
  ClimateData,
  DiseaseAnalyzeResponse,
  ElevationData,
  Farm,
  FarmContextResponse,
  FarmCreateInput,
  GeocodedLocation,
  HealthStatus,
  NewsData,
  ProviderStatusInfo,
  SoilAdviseRequest,
  SoilAdviseResponse,
  WeatherData,
} from "../types";

type RequestOptions = { signal?: AbortSignal };

export const apiClient = axios.create({
  baseURL: "/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

apiClient.interceptors.response.use(
  (response) => {
    const contentType = String(response.headers["content-type"] || "");
    if (
      response.config.url?.startsWith("/") &&
      contentType.includes("text/html")
    ) {
      return Promise.reject(
        new Error(
          "API route returned the frontend page. Configure the Cloudflare /api proxy and backend origin.",
        ),
      );
    }
    return response;
  },
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 429) {
      const retryHeader = error.response.headers?.["retry-after"];
      const retrySeconds =
        typeof retryHeader === "string" || typeof retryHeader === "number"
          ? Number.parseInt(String(retryHeader), 10)
          : Number.NaN;
      const waitNotice =
        Number.isFinite(retrySeconds) && retrySeconds > 0
          ? ` Please wait ${retrySeconds} seconds and try again.`
          : " Please wait a moment and try again.";
      return Promise.reject(new Error(`Rate limit exceeded.${waitNotice}`));
    }
    return Promise.reject(error);
  },
);

export const farmService = {
  async createFarm(input: FarmCreateInput): Promise<Farm> {
    const res = await apiClient.post<Farm>("/farms", input);
    return res.data;
  },

  async listFarms(options?: RequestOptions): Promise<Farm[]> {
    const res = await apiClient.get<Farm[]>("/farms", options);
    return res.data;
  },

  async getFarm(farmId: number): Promise<Farm> {
    const res = await apiClient.get<Farm>(`/farms/${farmId}`);
    return res.data;
  },

  async getFarmContext(
    farmId: number,
    options?: RequestOptions,
  ): Promise<FarmContextResponse> {
    const res = await apiClient.get<FarmContextResponse>(
      `/farms/${farmId}/context`,
      options,
    );
    return res.data;
  },
};

export const locationService = {
  async geocode(
    query: string,
    options?: RequestOptions,
  ): Promise<GeocodedLocation> {
    const res = await apiClient.post<GeocodedLocation>(
      "/location/geocode",
      {
        query,
      },
      options,
    );
    return res.data;
  },

  async reverseGeocode(lat: number, lon: number): Promise<GeocodedLocation> {
    const res = await apiClient.get<GeocodedLocation>("/location/reverse", {
      params: { lat, lon },
    });
    return res.data;
  },
};

export const weatherService = {
  async getWeather(
    lat: number,
    lon: number,
    options?: RequestOptions,
  ): Promise<WeatherData> {
    const res = await apiClient.get<WeatherData>("/weather", {
      params: { lat, lon },
      signal: options?.signal,
    });
    return res.data;
  },

  async getClimate(
    lat: number,
    lon: number,
    options?: RequestOptions,
  ): Promise<ClimateData> {
    const res = await apiClient.get<ClimateData>("/climate", {
      params: { lat, lon },
      signal: options?.signal,
    });
    return res.data;
  },
};

export const environmentService = {
  async getAirQuality(
    lat: number,
    lon: number,
    options?: RequestOptions,
  ): Promise<AirQualityData> {
    const res = await apiClient.get<AirQualityData>(
      "/environment/air-quality",
      { params: { lat, lon }, signal: options?.signal },
    );
    return res.data;
  },

  async getElevation(
    lat: number,
    lon: number,
    options?: RequestOptions,
  ): Promise<ElevationData> {
    const res = await apiClient.get<ElevationData>("/environment/elevation", {
      params: { lat, lon },
      signal: options?.signal,
    });
    return res.data;
  },
};

export const providerService = {
  async getProvidersHealth(): Promise<ProviderStatusInfo[]> {
    const res = await apiClient.get<ProviderStatusInfo[]>("/providers/health");
    return res.data;
  },
};

export const healthService = {
  async getHealth(options?: RequestOptions): Promise<HealthStatus> {
    const res = await apiClient.get<HealthStatus>("/health", options);
    return res.data;
  },
};

export const newsService = {
  async getAgriculturalNews(
    query = "agriculture",
    options?: RequestOptions,
  ): Promise<NewsData> {
    const res = await apiClient.get<NewsData>("/news", {
      params: { query },
      signal: options?.signal,
    });
    return res.data;
  },
};

export const biodiversityService = {
  async getBiodiversity(
    lat: number,
    lon: number,
    options?: RequestOptions,
  ): Promise<BiodiversityData> {
    const res = await apiClient.get<BiodiversityData>("/biodiversity", {
      params: { lat, lon },
      signal: options?.signal,
    });
    return res.data;
  },
};

export const diseaseService = {
  async analyzeDisease(
    file: File,
    crop: string,
    farmId?: number,
  ): Promise<DiseaseAnalyzeResponse> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("crop", crop);
    if (farmId) {
      formData.append("farm_id", farmId.toString());
    }

    const res = await apiClient.post<DiseaseAnalyzeResponse>(
      "/disease/analyze",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
    return res.data;
  },
};

export const soilService = {
  async adviseSoil(req: SoilAdviseRequest): Promise<SoilAdviseResponse> {
    const res = await apiClient.post<SoilAdviseResponse>("/soil/advise", req);
    return res.data;
  },
};

export const advisoryService = {
  async generateAdvisory(
    req: AdvisoryGenerateRequest,
  ): Promise<AdvisoryGenerateResponse> {
    const res = await apiClient.post<AdvisoryGenerateResponse>(
      "/advisory/generate",
      req,
    );
    return res.data;
  },

  async listAdvisories(
    farmId?: number,
    options?: RequestOptions,
  ): Promise<AdvisoryDetailResponse[]> {
    const res = await apiClient.get<AdvisoryDetailResponse[]>("/advisories", {
      params: { farm_id: farmId },
      signal: options?.signal,
    });
    return res.data;
  },

  async getAdvisory(id: number): Promise<AdvisoryDetailResponse> {
    const res = await apiClient.get<AdvisoryDetailResponse>(
      `/advisories/${id}`,
    );
    return res.data;
  },
};
