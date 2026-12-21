import ServicePageLayout from '../components/ServicePageLayout';
import { servicePages, SOLID_SURFACE_PATH } from '../data/servicePages';

export default function SolidSurface() {
  return <ServicePageLayout page={servicePages[SOLID_SURFACE_PATH]} />;
}
