
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Rutas en inglés heredadas de la plantilla: se eliminaron y se redirigen
  // a su equivalente en español por si alguien guardó un enlace.
  async redirects() {
    const rutas: Record<string, string> = {
      '/documents': '/documentos',
      '/properties': '/propiedades',
      '/tenants': '/arrendatarios',
      '/societies': '/sociedades',
      '/users': '/usuarios',
      '/user-society': '/usuario-sociedad',
      '/document-types': '/tipos-de-documento',
      '/profile': '/perfil',
      '/login': '/ingresar',
      '/leases': '/arriendos',
    };
    return Object.entries(rutas).map(([source, destination]) => ({ source, destination, permanent: false }));
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
