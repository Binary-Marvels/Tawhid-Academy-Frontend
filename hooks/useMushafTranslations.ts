import { useMemo } from 'react';
import { useQuery } from 'react-query';
import { getTranslations } from '../services/mushaf';
import {
  MushafTranslationGroup,
  MushafTranslationOption,
  QuranTranslationResource,
} from '../interface/mushaf.interface';

// languages shown first in Settings > Translation, the rest follow alphabetically
const FIRST_LANGUAGES = ['english', 'urdu'];

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

// translator list from the backend, grouped by language for the translation settings
const useMushafTranslations = () => {
  const { data, isLoading } = useQuery(['mushaf-translations'], () => getTranslations(), {
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });

  return useMemo(() => {
    const resources: QuranTranslationResource[] = data?.translations ?? [];
    const byLanguage = new Map<string, MushafTranslationOption[]>();
    resources.forEach((resource) => {
      const language = (resource.language_name || 'other').toLowerCase();
      if (!byLanguage.has(language)) byLanguage.set(language, []);
      byLanguage.get(language)?.push({ id: String(resource.id), name: resource.name });
    });

    const rank = (language: string) => {
      const index = FIRST_LANGUAGES.indexOf(language);
      return index === -1 ? FIRST_LANGUAGES.length : index;
    };
    const groups: MushafTranslationGroup[] = [...byLanguage.entries()]
      .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
      .map(([language, options]) => ({
        language: capitalize(language),
        options: options.sort((a, b) => a.name.localeCompare(b.name)),
      }));

    const options = groups.flatMap((group) => group.options);
    return { groups, options, isLoading };
  }, [data, isLoading]);
};

export default useMushafTranslations;
