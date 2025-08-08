import axios, { AxiosInstance, AxiosResponse } from "axios";
import {
  User,
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  Problem,
  Contest,
  SubmissionResult,
  ProgrammingLanguage,
} from "../types";

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: process.env.REACT_APP_API_URL || "http://localhost:8000/api",
      timeout: 10000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Response interceptor to handle auth errors
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          window.location.href = "/login";
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async login(data: LoginRequest): Promise<AuthResponse> {
    const response: AxiosResponse<{ data: AuthResponse }> = await this.api.post(
      "/auth/login",
      data
    );
    return response.data.data;
  }

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response: AxiosResponse<{ data: AuthResponse }> = await this.api.post(
      "/auth/register",
      data
    );
    return response.data.data;
  }

  async logout(): Promise<void> {
    await this.api.post("/auth/logout");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }

  async getProfile(): Promise<User> {
    const response: AxiosResponse<{ data: User }> = await this.api.get(
      "/auth/profile"
    );
    return response.data.data;
  }

  async updateProfile(data: Partial<User>): Promise<User> {
    const response: AxiosResponse<{ data: User }> = await this.api.put(
      "/auth/profile",
      data
    );
    return response.data.data;
  }

  // Problem endpoints
  async getProblems(
    page = 1,
    limit = 20,
    filters?: any
  ): Promise<{
    problems: Problem[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters,
    });
    const response = await this.api.get(`/problems?${params}`);
    return response.data;
  }

  async getProblem(id: string): Promise<Problem> {
    const response: AxiosResponse<{ data: Problem }> = await this.api.get(
      `/problems/${id}`
    );
    return response.data.data;
  }

  async submitCode(
    problemId: string,
    code: string,
    language: ProgrammingLanguage
  ): Promise<SubmissionResult> {
    const response: AxiosResponse<{ data: SubmissionResult }> =
      await this.api.post("/submissions", {
        problemId,
        code,
        language,
      });
    return response.data.data;
  }

  async getSubmissions(
    problemId?: string,
    userId?: string
  ): Promise<SubmissionResult[]> {
    const params = new URLSearchParams();
    if (problemId) params.append("problemId", problemId);
    if (userId) params.append("userId", userId);

    const response: AxiosResponse<{ data: SubmissionResult[] }> =
      await this.api.get(`/submissions?${params}`);
    return response.data.data;
  }

  async getSubmission(id: string): Promise<SubmissionResult> {
    const response: AxiosResponse<{ data: SubmissionResult }> =
      await this.api.get(`/submissions/${id}`);
    return response.data.data;
  }

  // Code execution (simple endpoint)
  async executeCode(
    language: ProgrammingLanguage,
    code: string,
    input?: string
  ): Promise<any> {
    const response = await this.api.post("/execute", { language, code, input });
    return response.data;
  }

  // Contest endpoints
  async getContests(
    page = 1,
    limit = 20,
    type?: string
  ): Promise<{
    contests: Contest[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });
    if (type) params.append("type", type);

    const response = await this.api.get(`/contests?${params}`);
    return response.data;
  }

  async getContest(id: string): Promise<Contest> {
    const response: AxiosResponse<{ data: Contest }> = await this.api.get(
      `/contests/${id}`
    );
    return response.data.data;
  }

  async createContest(data: Partial<Contest>): Promise<Contest> {
    const response: AxiosResponse<{ data: Contest }> = await this.api.post(
      "/contests",
      data
    );
    return response.data.data;
  }

  async joinContest(id: string, roomCode?: string): Promise<void> {
    await this.api.post(`/contests/${id}/join`, { roomCode });
  }

  async leaveContest(id: string): Promise<void> {
    await this.api.post(`/contests/${id}/leave`);
  }

  async getContestLeaderboard(id: string): Promise<any[]> {
    const response = await this.api.get(`/contests/${id}/leaderboard`);
    return response.data.data;
  }

  // Health check
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    // Health endpoint is at root, not under /api
    const origin = (
      this.api.defaults.baseURL || "http://localhost:8000/api"
    ).replace(/\/?api$/i, "");
    const response = await axios.get(`${origin}/health`);
    return response.data.data;
  }
}

export const apiService = new ApiService();
export default apiService;
