import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface PageSEOConfig {
  title: string;
  description?: string;
}

const PAGE_SEO_MAP: Record<string, PageSEOConfig> = {
  '/login': {
    title: 'Login – Oxford School Chityala Fee Management',
    description: 'Sign in to the Oxford School Chityala fee and salary management portal.',
  },
  '/dashboard': {
    title: 'Dashboard – Oxford School Management',
    description: 'Overview of school finances, student fees, and staff salaries at Oxford School Chityala.',
  },
  '/students': {
    title: 'Students – Fee Records | Oxford School Chityala',
    description: 'Manage student fee records, view payment history, and track dues for Oxford School Chityala.',
  },
  '/staff': {
    title: 'Staff & Salary Management | Oxford School Chityala',
    description: 'Manage staff records, salary disbursements, and staff attendance for Oxford School Chityala.',
  },
  '/reports': {
    title: 'Financial Reports & Analytics | Oxford School Chityala',
    description: 'View detailed financial reports, fee collection analytics, and salary summaries.',
  },
  '/expenses': {
    title: 'Expense Management | Oxford School Chityala',
    description: 'Track and manage school expenses, bills, and land lease payments.',
  },
  '/attendance': {
    title: 'Attendance Tracker | Oxford School Chityala',
    description: 'Mark and manage daily student attendance for Oxford School Chityala.',
  },
  '/settings': {
    title: 'Settings | Oxford School Chityala',
    description: 'Configure school details, fee structures, and system settings.',
  },
  '/admin': {
    title: 'Admin Panel | Oxford School Chityala',
    description: 'System-wide administration and access control for Oxford School Chityala.',
  },
  '/portal/staff': {
    title: 'Staff Portal | Oxford School Chityala',
    description: 'Staff self-service portal for Oxford School Chityala.',
  },
  '/portal/student': {
    title: 'Student Portal | Oxford School Chityala',
    description: 'Student self-service portal to view fee statements at Oxford School Chityala.',
  },
};

const DEFAULT_SEO: PageSEOConfig = {
  title: 'Oxford School Chityala – Fee & Salary Management',
  description:
    'Official fee and salary management portal for Oxford School Chityala, Telangana.',
};

const META_DESCRIPTION_SELECTOR = 'meta[name="description"]';

export function usePageSEO() {
  const location = useLocation();

  useEffect(() => {
    const config = PAGE_SEO_MAP[location.pathname] ?? DEFAULT_SEO;

    // Update document title
    document.title = config.title;

    // Update meta description
    if (config.description) {
      let descTag = document.querySelector<HTMLMetaElement>(META_DESCRIPTION_SELECTOR);
      if (!descTag) {
        descTag = document.createElement('meta');
        descTag.name = 'description';
        document.head.appendChild(descTag);
      }
      descTag.content = config.description;
    }
  }, [location.pathname]);
}
