import Docker from "dockerode";
import fs from "fs";
import os from "os";
import path from "path";
import { ProgrammingLanguage } from "../types/problem";
import { logger } from "../utils/logger";

export interface ExecutionRequest {
  language: ProgrammingLanguage;
  code: string;
  input?: string;
  timeLimitMs?: number;
  memoryLimitMb?: number;
}

export interface ExecutionResult {
  status:
    | "ok"
    | "compilation_error"
    | "runtime_error"
    | "time_limit_exceeded"
    | "system_error";
  stdout?: string;
  stderr?: string;
  executionTimeMs?: number;
  memoryUsedKb?: number;
  compilationOutput?: string;
  systemError?: string;
}

export class CodeExecutionService {
  private docker: Docker | null;

  constructor() {
    try {
      this.docker = new Docker();
    } catch (error: any) {
      logger.warn("Docker initialization failed", { error: error?.message });
      this.docker = null;
    }
  }

  public async isDockerAvailable(): Promise<boolean> {
    try {
      if (!this.docker) return false;
      await this.docker.ping();
      return true;
    } catch {
      return false;
    }
  }

  public async execute(request: ExecutionRequest): Promise<ExecutionResult> {
    const dockerAvailable = await this.isDockerAvailable();
    if (!dockerAvailable) {
      return {
        status: "system_error",
        systemError:
          "Execution service is unavailable (Docker is not running). Please start Docker to enable code execution.",
      };
    }

    // TODO: Implement per-language docker execution
    // For now, return a stub result to unblock frontend integration
    return {
      status: "ok",
      stdout: "Execution stub: Service reachable.",
      stderr: "",
      executionTimeMs: 1,
      memoryUsedKb: 0,
    };
  }
}

export const codeExecutionService = new CodeExecutionService();
