import { Router } from "express";
import { CodeExecutionController } from "../controllers/codeExecutionController";
import { validateBody } from "../middleware/validation";
import Joi from "joi";
import { ProgrammingLanguage } from "../types/problem";

const router = Router();

const executeSchema = Joi.object({
  language: Joi.string()
    .valid(...Object.values(ProgrammingLanguage))
    .required(),
  code: Joi.string().min(1).max(20000).required(),
  input: Joi.string().allow("").optional(),
});

router.post("/", validateBody(executeSchema), CodeExecutionController.execute);

export default router;
