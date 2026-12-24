import claims from '@/data/claims.json';
import AdLandingLayout from '../components/AdLandingLayout';
import { getLandingPages } from '../data/landingPages';

const page = getLandingPages(claims).nwa;

export default function NwaLanding() {
  return <AdLandingLayout page={page} />;
}
