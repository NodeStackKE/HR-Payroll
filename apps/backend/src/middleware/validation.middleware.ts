import { NextFunction, Request, RequestHandler, Response } from "express";
import { ZodTypeAny } from "zod";

export interface ValidationSchemas<
  TBody extends ZodTypeAny = ZodTypeAny,
  TQuery extends ZodTypeAny = ZodTypeAny,
  TParams extends ZodTypeAny = ZodTypeAny,
  THeaders extends ZodTypeAny = ZodTypeAny,
> {
  body?: TBody;
  query?: TQuery;
  params?: TParams;
  headers?: THeaders;
}

export function validateRequest(schemas: ValidationSchemas): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.params) {
        req.params = schemas.params.parse(req.params) as Request["params"];
      }
      if (schemas.query) {
        req.query = schemas.query.parse(req.query) as Request["query"];
      }
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      if (schemas.headers) {
        schemas.headers.parse(req.headers);
      }
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function validateBody<TSchema extends ZodTypeAny>(
  schema: TSchema
): RequestHandler {
  return validateRequest({ body: schema });
}

export function validateQuery<TSchema extends ZodTypeAny>(
  schema: TSchema
): RequestHandler {
  return validateRequest({ query: schema });
}

export function validateParams<TSchema extends ZodTypeAny>(
  schema: TSchema
): RequestHandler {
  return validateRequest({ params: schema });
}
