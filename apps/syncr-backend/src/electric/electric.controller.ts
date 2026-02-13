import { Controller, Get, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { Request, Response } from 'express';

// Only forward Electric protocol params - NEVER data-access params (table, where, columns, replica)
const ELECTRIC_PARAMS = ['offset', 'handle', 'live', 'cursor'];

@Controller('electric')
@UseGuards(AuthGuard)
export class ElectricController {
  @Get('v1/shape')
  async proxy(@Req() req: Request, @Res() res: Response) {
    const userId = (req as any).user.id;

    // Sanitize userId to prevent SQL injection - only allow alphanumeric, hyphens, underscores
    if (!/^[\w-]+$/.test(userId)) {
      res.status(400).json({ error: 'Invalid user ID' });
      return;
    }

    const electricUrl = new URL('/v1/shape', process.env.ELECTRIC_URL || 'http://localhost:3001');

    // Forward only allowed Electric protocol params from the client
    for (const param of ELECTRIC_PARAMS) {
      const value = req.query[param];
      if (value !== undefined) {
        electricUrl.searchParams.set(param, String(value));
      }
    }

    // Server controls table and WHERE - NEVER trust client
    electricUrl.searchParams.set('table', 'todo');
    electricUrl.searchParams.set('where', `"userId" = '${userId}'`);

    // Abort upstream fetch if client disconnects
    const abort = new AbortController();
    req.on('close', () => abort.abort());

    try {
      const resp = await fetch(electricUrl.toString(), {
        signal: abort.signal,
      });

      const headersToForward = [
        'electric-handle',
        'electric-offset',
        'electric-schema',
        'electric-cursor',
        'electric-up-to-date',
        'cache-control',
        'etag',
        'content-type',
      ];
      for (const header of headersToForward) {
        const value = resp.headers.get(header);
        if (value) res.setHeader(header, value);
      }
      res.setHeader('vary', 'Cookie');

      res.status(resp.status);

      if (!resp.body) {
        res.end();
        return;
      }

      // Stream the response from Electric to the client
      const reader = resp.body.getReader();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          res.write(value);
        }
      } finally {
        res.end();
      }
    } catch (error) {
      if (abort.signal.aborted) return;
      if (!res.headersSent) {
        res.status(502).json({ error: 'Electric service unavailable' });
      }
    }
  }
}
