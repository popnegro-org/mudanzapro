import React, { useEffect, useMemo } from 'react';
import { HelmetProvider, type HelmetServerState } from 'react-helmet-async';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Calculator,
  Check,
  ClipboardList,
  MapPin,
  Menu,
  Route,
  Truck,
  X,
} from 'lucide-react';
import LeadManager from './components/LeadManager';
import SeoManager from './components/SeoManager';
import Analytics from './components/Analytics';
import FAQSection from './components/FAQSection';
import QuoteCalculator from './components/QuoteCalculator';
import ServicesSection from './components/ServicesSection';
import DepartmentsGrid from './components/DepartmentsGrid';
import Checklist from './components/Checklist';
import RecommendedCompanies from './components/RecommendedCompanies';
import { BRANDS } from './data';
import { BrandConfig } from './types';
import { useLeads } from './hooks/useLeads';
import { useAppNavigation } from './hooks/useAppNavigation';
import { themeConfig } from './theme/theme.config';

const neutralBrand: BrandConfig = {
  ...BRANDS.empresas,
  name: themeConfig.brand.name,
  tagline: themeConfig.brand.tagline,
  primaryColor: `from-[${themeConfig.palette.primary}] to-[${themeConfig.palette.accent}]`,
  secondaryColor: themeConfig.palette.primary,
  accentColor: themeConfig.palette.accent,
  gradientFrom: themeConfig.palette.primary,
  gradientTo: themeConfig.palette.accent,
  domain: themeConfig.site.domain,
  phone: '',
  email: '',
 ¶»§q«^