/* eslint-disable operator-linebreak */
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

const useBackWithDynamicReload = () => {
  const router = useRouter();
  const [isReloading, setIsReloading] = useState(false);

  useEffect(() => {
    if (isReloading && router.pathname.includes('/users?tab=')) {
      window.location.reload();
    }
  }, [isReloading, router.pathname]);

  const handleBack = () => {
    if (
      router.asPath.includes('/edit-profile') ||
      router.asPath.includes('/view-profile') ||
      router.asPath.includes('/userTable')
    ) {
      const previousTab = router.query.userRole as string;

      router.push(
        `/users?tab=${
          previousTab === 'MAIN SCHEDULER' ? 'SCHEDULER' : previousTab
        }`,
      );
      setIsReloading(true);
    } else {
      router.back();
    }
  };

  return handleBack;
};

export default useBackWithDynamicReload;
