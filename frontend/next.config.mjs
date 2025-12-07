import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
// Directorio raíz del monorepo (un nivel arriba de frontend)
const monorepoRoot = join(__dirname, '..');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Configuración para monorepo: ambos deben apuntar al mismo directorio
  outputFileTracingRoot: monorepoRoot,
  turbopack: {
    root: monorepoRoot
  }
};

export default nextConfig;

