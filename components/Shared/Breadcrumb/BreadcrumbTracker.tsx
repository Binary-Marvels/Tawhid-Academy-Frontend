/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import useHistoryStore from '../../../store/breadcrums.store';

// Static route naming
const routeLabelMap: Record<string, string> = {
  'teacher-profile': 'Dashboard',
  'teacher-session': 'Teacher Session',
  subjects: 'Subjects',
  'add-subject': 'Create Subject',
  courses: 'Courses',
  'add-course': 'Create Course',
  units: 'Units',
  'add-unit': 'Create Unit',
  lessons: 'Lessons',
  'add-lesson': 'Create Lesson',
  quizzes: 'Quizzes',
  'add-quiz': 'Create Quiz',
  'demo-courses': 'Demo Courses',
  'add-demo-course': 'Create Demo Course',
  'student-library': 'Student Library',
  activities: 'Activities',
  'add-activity': 'Create Activity',
  'view-activity': 'View Activity',
  duas: "Dua's",
  'add-dua': 'Create Dua',
  'view-dua': 'View Dua',
  kalmas: "Kalma's",
  'add-kalma': 'Create Kalma',
  'view-kalma': 'View Kalma',
  'mushaf-course': 'Mushaf Course',
  'view-surah': 'View Surah',
};

export default function BreadcrumbTracker() {
  const router = useRouter();
  const addToHistory = useHistoryStore((state) => state.addToHistory);
  const updateLastHistory = useHistoryStore((state) => state.updateLastHistory);
  const resetHistory = useHistoryStore((state) => state.resetHistory);
  const history = useHistoryStore((state) => state.history);

  useEffect(() => {
    if (!router.isReady) return; // Wait until router is ready

    const { asPath, query } = router;
    const pathWithoutQuery = asPath.split('?')[0];
    const segments = pathWithoutQuery.split('/').filter(Boolean);
    const lastSegment = segments.at(-1) || '';

    const rootRoutes = ['subjects', 'courses', 'units', 'lessons', 'quizzes', 'dashboard', 'teacher-profile', 'demo-courses', 'student-library', 'activities', 'duas', 'kalmas', 'mushaf-course'];

    let label: string;

    // Now when we go edit we can see the edit name instead of edit-entity
    if (lastSegment.startsWith('edit-')) {
      if (query.name) {
        // ✅ Use entity name if provided in query
        label = decodeURIComponent(query.name as string);
      } else {
        // fallback to "Edit ..."
        const entity = lastSegment?.replace('edit-', '');
        label = `Edit ${entity.charAt(0).toUpperCase() + entity.slice(1)}`;
      }
    } else if (query.name) {
      label = decodeURIComponent(query?.name as string);
    } else {
      label = routeLabelMap[lastSegment] || decodeURIComponent(lastSegment);
    }

    const cleanHref = `${pathWithoutQuery}${query.id ? `?id=${query.id}` : ''}`;

    // 🔥 KEY FIX: Check if we're just updating the ID on the same route
    const lastItem = history.at(-1);
    const isSameRouteWithDifferentId = lastItem
      && lastItem.href.split('?')[0] === pathWithoutQuery
      && lastItem.label === label
      && lastItem.href !== cleanHref;

    // Prevent duplicates based on both href and label
    // eslint-disable-next-line max-len
    if (!lastItem || (lastItem.href !== cleanHref && lastItem.label !== label && !isSameRouteWithDifferentId)) {
      if (rootRoutes.includes(lastSegment)) {
        resetHistory();
      }

      addToHistory({ label, href: cleanHref });
    } else if (isSameRouteWithDifferentId) {
      // 🔄 Update the existing item's href with the new ID
      updateLastHistory({ label, href: cleanHref });
    }
  }, [router.asPath]);

  return null;
}
