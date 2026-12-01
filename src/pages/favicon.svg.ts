import type { APIRoute } from 'astro';
import { logoSvgDocument } from '../lib/logo';

// ロゴと同じ式から、ビルド時に dist/favicon.svg を生成する。
export const GET: APIRoute = () => new Response(logoSvgDocument('icon'), {
  headers: { 'Content-Type': 'image/svg+xml' },
});
