import { Request, Response, NextFunction } from 'express';

// Middleware de timeout — RNF de Desempenho: cada endpoint deve responder em no máximo 5 segundos
export function timeoutMiddleware(ms: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const timer = setTimeout(() => {
      if (!res.headersSent) {
        res.status(408).json({ message: 'Tempo limite da requisição excedido' });
      }
    }, ms);

    res.on('finish', () => clearTimeout(timer));
    res.on('close', () => clearTimeout(timer));

    next();
  };
}
