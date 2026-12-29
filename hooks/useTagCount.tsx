/* eslint-disable consistent-return */
import { useEffect, useState } from 'react';

const useTagCount = (containerId: string): number => {
  const [maxTagCount, setMaxTagCount] = useState<number>(2);

  useEffect(() => {
    const handleResize = () => {
      const divWidth = document.getElementById(containerId)?.offsetWidth;
      if (divWidth) {
        if (divWidth < 425) {
          setMaxTagCount(2);
        } else if (divWidth < 590) {
          setMaxTagCount(2);
        } else {
          setMaxTagCount(3);
        }
      }
    };

    handleResize();

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [containerId]);

  return maxTagCount;
};

export default useTagCount;
