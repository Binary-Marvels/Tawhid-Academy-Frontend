/* eslint-disable @typescript-eslint/no-use-before-define */
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

// function checkPath({ paths, url }: { paths: any; url: any }) {
//   return paths.some((path: any) => url.startsWith(path));
// }
function checkPath({ paths, url }: { paths: any; url: any }) {
  const cleanUrl = url?.split('?')[0]; // always strip query
  return paths?.some((path: string) => cleanUrl === path);
}

function useAuth() {
  const router = useRouter();

  const [authorized, setAuthorized] = useState(false);
  const [authToken, setAuthToken] = useState();
  const [user, setUser] = useState();

  useEffect(() => {
    authCheck(router.asPath);

    // set authorized to false to hide page content while changing routes
    const hideContent = () => setAuthorized(false);
    router.events.on('routeChangeStart', hideContent);

    // run auth check on route change
    router.events.on('routeChangeComplete', authCheck);

    // unsubscribe from events in useEffect return function
    return () => {
      router.events.off('routeChangeStart', hideContent);
      router.events.off('routeChangeComplete', authCheck);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function authCheck(url: any) {
    const data = localStorage.getItem('toheeda-academy') as any;
    const parsedDataUser = JSON.parse(data);

    setUser(parsedDataUser?.User?.role);
    const token = parsedDataUser?.token;
    setAuthToken(token);
    // redirect to login page if accessing a private page and not logged in
    const hrPublicPath = [
      '/retention-bonus',
      '/dashboard',
      '/create-account',
      '/summary',
      '/users',
      '/view-profile',
      '/calender',
      '/edit-profile',
      '/reports',
      '/graphs',
      '/event',
      '/teacher-profile',
      '/terms-policies',
      '/unsubscribe',
      '/slides',
      '/logs',
      '/email-logs',
      '/teacher-logs',
      '/lms-logs',
      '/add-user',
      '/quiz-check',
      '/student-feedback',
      '/teacher-evaluations',
      '/evaluation-questions',
      '/reports/student-no-show',
      '/view-profile/teacher-profile',
      "/teacher-students",
      '/refer-friend',
    ];
    const adminPublicPath = [
      '/retention-bonus',
      '/dashboard',
      '/create-account',
      '/summary',
      '/users',
      '/view-profile',
      '/view-profile/teacher-profile',
      '/calender',
      '/edit-profile',
      '/reports',
      '/reports/student-no-show',
      '/graphs',
      '/event',
      '/teacher-profile',
      '/terms-policies',
      '/unsubscribe',
      '/slides',
      '/subjects',
      '/subjects/subject',
      '/subjects/add-subject',
      '/subjects/edit-subject',
      '/courses',
      '/courses/course',
      '/courses/add-course',
      '/courses/edit-course',
      '/units',
      '/units/unit',
      '/units/add-unit',
      '/units/edit-unit',
      '/lessons',
      '/lessons/general-info',
      '/lessons/slide-deck',
      '/lessons/lesson-video',
      '/lessons/add-lesson',
      '/lessons/edit-lesson',
      '/quizzes',
      '/quizzes/add-quiz',
      '/quizzes/edit-quiz',
      '/quizzes/quiz-detail',
      '/quizzes/view-quiz',
      '/quizzes/attempt-quiz',
      '/demo-courses',
      '/mushaf-course',
      '/mushaf-course/view-surah',
      '/demo-courses/course',
      '/demo-courses/assessment',
      '/demo-courses/add-demo-course',
      '/demo-courses/edit-demo-course',
      '/demo-courses/add-assessment',
      '/demo-courses/edit-assessment',
      '/rating-questions',
      '/rating-questions/add-questions',
      '/system-feedback',
      '/attempted-assessments',
      '/attempted-assessments/assessments',
      '/unattempted-assessments',
      '/unattempted-assessments/unattempted',
      '/logs',
      '/email-logs',
      '/teacher-logs',
      '/lms-logs',
      '/add-user',
      '/quiz-check',
      '/student-library',
      '/student-library/library',
      '/student-library/add-book',
      '/student-library/edit-book',
      '/student-feedback',
      '/teacher-evaluations',
      '/evaluation-questions',
      '/student-profile',
      '/activities',
      '/activities/add-activity',
      '/activities/edit-activity',
      '/activities/view-activity',
      '/kalmas',
      '/kalmas/add-kalma',
      '/kalmas/view-kalma',
      '/kalmas/edit-kalma',
      '/duas',
      '/duas/add-dua',
      '/duas/view-dua',
      '/duas/edit-dua',
      '/teacher-students',
      '/student-profile/attendance-report',
      '/refer-friend',
      '/refer-friend/referrals',
    ];
    const schedulerPublicPath = [
      '/dashboard',
      '/summary',
      '/users',
      '/edit-profile',
      '/view-profile',
      '/create-account',
      '/calender',
      '/teacher-profile',
      '/terms-policies',
      '/unsubscribe',
      '/add-user',
      '/reports/student-no-show',
      '/attempted-assessments',
      '/attempted-assessments/assessments',
      '/view-profile/teacher-profile',
      '/refer-friend',
    ];
    const agentPublicPath = [
      '/dashboard',
      '/summary',
      '/view-profile',
      '/edit-profile',
      '/users',
      '/create-account',
      '/calender',
      '/unsubscribe',
      '/add-user',
      '/email-logs',
      '/reports/student-no-show',
      '/attempted-assessments',
      '/attempted-assessments/assessments',
      '/unattempted-assessments',
      '/unattempted-assessments/unattempted',
      '/view-profile/teacher-profile',
      "/teacher-students",
      '/refer-friend',
      '/refer-friend/referrals',
      // LMS: browse only (no add / edit pages)
      '/subjects',
      '/subjects/subject',
      '/courses',
      '/courses/course',
      '/units',
      '/units/unit',
      '/lessons',
      '/lessons/general-info',
      '/quizzes',
      '/quizzes/quiz-detail',
      '/quizzes/view-quiz',
      '/activities',
      '/activities/view-activity',
    ];
    const teacherPublicPath = [
      '/retention-bonus',
      '/teacher-logs',
      '/student-profile',
      '/student-profile/attendance-report',
      '/users',
      '/view-profile',
      '/calender',
      '/teacher-profile',
      '/terms-policies',
      '/unsubscribe',
      '/add-user',
      '/subjects',
      '/subjects/subject',
      '/courses',
      '/courses/course',
      '/units',
      '/units/unit',
      '/lessons',
      '/lessons/general-info',
      '/lessons/slide-deck',
      '/lessons/lesson-video',
      '/quiz-check',
      '/quiz-check/quiz',
      '/quizzes',
      '/quizzes/quiz-detail',
      '/quizzes/view-quiz',
      '/quizzes/attempt-quiz',
      '/lessons/teacher-session',
      '/reports/student-no-show',
      '/demo-courses',
      '/mushaf-course',
      '/mushaf-course/view-surah',
      '/demo-courses/course',
      '/demo-courses/assessment',
      '/attempted-assessments',
      '/attempted-assessments/assessments',
      '/unattempted-assessments',
      '/unattempted-assessments/unattempted',
      '/student-feedback',
      '/teacher-evaluations',
      '/activities',
      '/activities/view-activity',
      '/view-profile/teacher-profile',
      '/kalmas',
      '/kalmas/view-kalma',
      '/duas',
      '/duas/view-dua',
      '/teacher-students',
      '/refer-friend',
    ];
    const studentPublicPath = [
      '/dashboard',
      '/users',
      '/student-profile',
      '/view-profile',
      '/calender',
      '/terms-policies',
      '/unsubscribe',
      '/add-user',
      '/student/dashboard',
      '/refer-friend',
      '/refer-friend/referrals',
      '/student-profile/attendance-report',
      '/subjects',
      '/subjects/subject',
      '/courses',
      '/courses/course',
      '/units',
      '/units/unit',
      '/lessons',
      '/lessons/general-info',
      '/mushaf-course',
      '/mushaf-course/view-surah',
      '/demo-courses',
      '/demo-courses/course',
      '/demo-courses/assessment',
      '/student-library',
      '/saved-library',
      '/current-library',
      '/student-library/library',
      '/student-library/library/read-book',
      '/quiz-check',
      '/quizzes/view-quiz',
      '/attempted-assessments/assessments',
      '/activities',
      '/activities/view-activity',
      '/duas',
      '/duas/view-dua',
      '/kalmas',
      '/kalmas/view-kalma',
      '/view-profile/teacher-profile',
      '/duas/view-dua',
      '/rate-teacher',
    ];
    const authPath = ['/login', '/email-verification'];
    const publicPath = [
      '/login',
      '/email-verification',
      '/unsubscribe',
      '/terms-policies',
      '/refer-friend',
      // '/summary',
      // '/dashboard',
      // '/create-account',
      // '/users',
      // '/view-profile',
      // '/calender',
      // '/edit-profile',
      // '/reports',
      // '/teacher-profile',
      // '/add-user',
      // '/student-dashboard',
    ];

    const lmsManagerPublicPath = [
      '/users',
      '/view-profile',
      '/student-profile',
      '/student-profile/attendance-report',
      '/calender',
      '/reports',
      '/teacher-profile',
      '/terms-policies',
      '/unsubscribe',
      '/subjects',
      '/subjects/subject',
      '/subjects/add-subject',
      '/subjects/edit-subject',
      '/courses',
      '/courses/course',
      '/courses/add-course',
      '/courses/edit-course',
      '/units',
      '/units/unit',
      '/units/add-unit',
      '/units/edit-unit',
      '/lessons',
      '/lessons/general-info',
      '/lessons/slide-deck',
      '/lessons/lesson-video',
      '/lessons/add-lesson',
      '/lessons/edit-lesson',
      '/quizzes',
      '/quizzes/add-quiz',
      '/quizzes/edit-quiz',
      '/quizzes/quiz-detail',
      '/quizzes/view-quiz',
      '/quizzes/attempt-quiz',
      '/teacher-logs',
      '/lms-logs',
      '/summary',
      '/reports/student-no-show',
      '/demo-courses',
      '/mushaf-course',
      '/mushaf-course/view-surah',
      '/demo-courses/course',
      '/demo-courses/assessment',
      '/demo-courses/add-demo-course',
      '/demo-courses/edit-demo-course',
      '/demo-courses/add-assessment',
      '/demo-courses/edit-assessment',
      '/attempted-assessments',
      '/attempted-assessments/assessments',
      '/unattempted-assessments',
      '/unattempted-assessments/unattempted',
      '/student-library',
      '/student-library/library',
      '/student-library/add-book',
      '/student-library/edit-book',
      '/student-feedback',
      '/teacher-evaluations',
      '/evaluation-questions',
      '/activities',
      '/activities/add-activity',
      '/activities/edit-activity',
      '/activities/view-activity',
      '/kalmas',
      '/kalmas/add-kalma',
      '/kalmas/view-kalma',
      '/kalmas/edit-kalma',
      '/duas',
      '/duas/add-dua',
      '/duas/view-dua',
      '/duas/edit-dua',
      '/view-profile/teacher-profile',
      "/teacher-students",
      '/quiz-check',
      '/refer-friend',
    ];

    const path = url.split('?')[0];

    // if !token  then not auhtorized  public path not acess
    if (!token && !checkPath({ paths: publicPath, url: path })) {
      setAuthorized(false);
      router.push({
        pathname: '/login',
      });
      // if token and userRole = teacher or Student are not allowed
      // paths access then condition is run
    } else if (
      parsedDataUser?.User?.role === 'STUDENT'
      && token
      && !checkPath({ paths: studentPublicPath, url: path })
    ) {
      setAuthorized(false);
      router.push({
        pathname: '/dashboard',
      });
      // if token and userRole = STUDENT are not allowed  paths access then condition is run
    } else if (
      parsedDataUser?.User?.role === 'TEACHER'
      && token
      && !checkPath({ paths: teacherPublicPath, url: path })
    ) {
      setAuthorized(false);
      router.push({
        pathname: '/teacher-profile',
      });
    } else if (
      parsedDataUser?.User?.role === 'LMS_MANAGER'
      && token
      && !checkPath({ paths: lmsManagerPublicPath, url: path })
    ) {
      setAuthorized(false);
      router.push({
        pathname: '/teacher-profile',
      });
    } else if (
      parsedDataUser?.User?.role === 'AGENT'
      && token
      && !checkPath({ paths: agentPublicPath, url: path })
    ) {
      setAuthorized(false);
      router.push({
        pathname: '/dashboard',
      });
      // if token and userRole = SCHEDULER AND MAIN_scheduler
      //  are not allowed  paths access then condition is run
    } else if (
      (parsedDataUser?.User?.role === 'MAIN_SCHEDULER'
        || parsedDataUser?.User?.role === 'SCHEDULER')
      && token
      && !checkPath({ paths: schedulerPublicPath, url: path })
    ) {
      setAuthorized(false);
      router.push({
        pathname: '/dashboard',
      });
      // if token and userRole = ADMIN or Hr are not allowed  paths access then condition is run
    } else if (
      parsedDataUser?.User?.role === 'ADMIN'
      && token
      && !checkPath({ paths: adminPublicPath, url: path })
    ) {
      setAuthorized(false);
      router.push({
        pathname: '/dashboard',
      });
      // if token then are not allowed auth path  paths access then condition is run
    } else if (
      parsedDataUser?.User?.role === 'HR'
      && token
      && !checkPath({ paths: hrPublicPath, url: path })
    ) {
      setAuthorized(false);
      router.push({
        pathname: '/dashboard',
      });
    } else if (token && checkPath({ paths: authPath, url: path })) {
      setAuthorized(true);
      router.push({
        pathname: '/dashboard',
      });
    } else {
      setAuthorized(true);
    }
    return { authorized, authToken, user };
  }
  return { authorized, authToken, user };
}
export default useAuth;
