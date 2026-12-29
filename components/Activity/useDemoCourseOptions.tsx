import { Button } from 'antd';
import React, { useRef, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { getDemoCourses } from '../../services/demoCourse';
import useDebounce from '../../utils/debounce';

type Option = { label: string; value: number };

const PAGE_SIZE = 10;

// Demo courses for a Select, loaded a page at a time and searched on the server.
// `selectedIds` stay in the options even when they are not in the loaded pages,
// so the Select shows their names; `knownOptions` gives names not loaded yet.
function useDemoCourseOptions(selectedIds: number[], knownOptions: Option[] = []) {
  const labels = useRef(new Map<number, string>());
  const [search, setSearch] = useState<string>('');
  const debouncedSearch = useDebounce(search, 300);

  const {
    data, isLoading, isFetchingNextPage, fetchNextPage, hasNextPage,
  } = useInfiniteQuery(
    ['demo-course-select', debouncedSearch],
    ({ pageParam = 0 }) => getDemoCourses({
      skip: pageParam,
      take: PAGE_SIZE,
      search: debouncedSearch,
    }),
    {
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom || undefined,
    },
  );

  const loadedOptions: Option[] = (data?.pages ?? [])
    .flatMap((page) => page?.demoCourses ?? [])
    .map((demoCourse: { id: number; title: string }) => ({
      label: demoCourse.title,
      value: demoCourse.id,
    }));

  [...knownOptions, ...loadedOptions].forEach(({ label, value }) => {
    labels.current.set(value, label);
  });

  const loadedIds = new Set(loadedOptions.map(({ value }) => value));
  const missingSelected = search ? [] : selectedIds
    .filter((id) => !loadedIds.has(id) && labels.current.has(id))
    .map((id) => ({ label: labels.current.get(id), value: id }));

  const options = [
    ...missingSelected,
    ...loadedOptions,
    ...(hasNextPage
      ? [{
          value: 'load_more',
          disabled: true,
          label: (
            <div className="flex justify-center w-full">
              <Button
                type="link"
                loading={isFetchingNextPage}
                // keep the dropdown open
                onMouseDown={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                }}
                onClick={(event) => {
                  event.stopPropagation();
                  fetchNextPage();
                }}
              >
                {isFetchingNextPage ? 'Loading...' : 'Load More'}
              </Button>
            </div>
          ),
        }]
      : []),
  ];

  return { options, isLoading, setSearch };
}

export default useDemoCourseOptions;
