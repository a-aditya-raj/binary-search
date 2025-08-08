import { Request, Response } from "express";
import { codeExecutionService } from "../services/codeExecutionService";
import { logger } from "../utils/logger";

export class CodeExecutionController {
  public static async execute(req: Request, res: Response): Promise<void> {
    try {
      const { language, code, input } = req.body || {};

      const result = await codeExecutionService.execute({
        language,
        code,
        input,
      });

      res.status(200).json({ success: true, data: result });
    } catch (error: any) {
      logger.error("Code execution failed:", error);
      res.status(500).json({
        success: false,
        message: "Code execution failed",
        error: error.message,
      });
    }
  }
}
