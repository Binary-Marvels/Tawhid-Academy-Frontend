import React, { useState } from 'react';
import { Button, Drawer } from 'antd';
import { useQuery } from 'react-query';
import useMushafTranslations from '../../../hooks/useMushafTranslations';
import { getReciters } from '../../../services/mushaf';
import { matchesSearch } from '../../../utils/searchText';
import ReciterDrawer from './ReciterDrawer';
import TranslationDrawer from './TranslationDrawer';
import ArabicTab from './ArabicTab';
import useMushafStore from '../../../store/mushafStore';
import TranslationTab from './TranslationTab';
import WordByWordTab from './WordByWordTab';

const MUSHAF_SETTINGS_TABS = ['Arabic', 'Translation', 'Word By Word'] as const;
type MushafSettingsTab = (typeof MUSHAF_SETTINGS_TABS)[number];
// quran.com's settings drawer width
const DRAWER_WIDTH = 384;

function SettingsDrawer() {
  const settingsView = useMushafStore((state) => state.settingsView);
  const setSettingsView = useMushafStore((state) => state.setSettingsView);
  const [activeTab, setActiveTab] = useState<MushafSettingsTab>('Arabic');
  const onClose = () => setSettingsView(null);
  const closeTranslationList = () => {
    setActiveTab('Translation');
    setSettingsView('settings');
  };
  const [isReciterDrawerOpen, setIsReciterDrawerOpen] = useState(false);
  // in the shared store so the audio player recites with the chosen reciter
  const selectedReciterId = useMushafStore((state) => state.reciterId);
  const setSelectedReciterId = useMushafStore((state) => state.setReciterId);
  const [search, setSearch] = useState('');

  // the backend returns every reciter at once (about 20), so the search filters
  // them here: instant, and forgiving ("al afasy" finds "al-`Afasy")
  const { data: allRecitersData, isLoading: isLoadingReciters } = useQuery(
    ['mushaf-reciters', ''],
    () => getReciters(),
    { enabled: settingsView !== null, refetchOnWindowFocus: false, staleTime: Infinity },
  );
  const allReciters: any[] = allRecitersData?.reciters ?? [];
  const reciters = allReciters.filter((reciter: any) => matchesSearch(
    search,
    reciter.name,
    reciter.style?.name,
    reciter.translated_name?.name,
    String(reciter.id),
  ));
  // the label comes from the full list, so a search never blanks it out
  const selectedReciter = allReciters.find((reciter: any) => reciter.id === selectedReciterId);
  const selectedReciterLabel = selectedReciter
    ? `${selectedReciter.name} - ${selectedReciter.style.name}`
    : '';
  const selectedTranslationIds = useMushafStore((state) => state.selectedTranslationIds);
  const setSelectedTranslationIds = useMushafStore((state) => state.setSelectedTranslationIds);
  const { groups: translationGroups, options: translationOptions } = useMushafTranslations();
  const selectedTranslationLabel = selectedTranslationIds
    .map((id) => translationOptions.find((option) => option.id === id)?.name)
    .filter(Boolean)
    .join(', ') || 'None selected';
  const resetArabicSettings = useMushafStore((state) => state.resetArabicSettings);
  const resetTranslationSettings = useMushafStore((state) => state.resetTranslationSettings);
  const resetWordByWordSettings = useMushafStore((state) => state.resetWordByWordSettings);
  const [resetKey, setResetKey] = useState(0);

  const handleReset = () => {
    resetArabicSettings();
    resetTranslationSettings();
    resetWordByWordSettings();
    setResetKey((prev) => prev + 1);
  };

  const tabContent: Record<MushafSettingsTab, React.ReactNode> = {
    Arabic: (
      <ArabicTab
        onOpenReciterDrawer={() => setIsReciterDrawerOpen(true)}
        reciter={selectedReciterLabel}
      />
    ),
    Translation: (
      <TranslationTab
        onOpenTranslationDrawer={() => setSettingsView('translations')}
        translations={selectedTranslationLabel}
      />
    ),
    'Word By Word': <WordByWordTab />,
  };

  return (
    <Drawer
      rootClassName="mushaf-scrollbar"
      open={settingsView !== null}
      onClose={onClose}
      push={false}
      placement="right"
      closable={false}
      width={`min(${DRAWER_WIDTH}px, 100%)`}
      styles={{
        content: { borderRadius: 0 },
        body: { padding: 0, overflow: 'hidden' },
      }}
    >
      <div className="h-full flex flex-col bg-white">
        {/* Tabs: three equal tabs across the top, the active one underlined */}
        <div role="tablist" aria-label="Settings" className="shrink-0 flex border-0 border-b-[2px] border-solid border-[#EBEEF0]">
          {MUSHAF_SETTINGS_TABS.map((tab) => {
            const isActive = tab === activeTab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 h-[59px] -mb-[2px] px-[8px] bg-transparent border-0 border-b-[2px] border-solid cursor-pointer text-[14px] leading-[19px] font-semibold transition-colors ${
                  isActive ? 'border-[#008484] text-[#008484]' : 'border-transparent text-[#666666] hover:text-[#1E293B]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Content (scrolls), remounted on reset so local state starts over */}
        <div key={resetKey} role="tabpanel" className="flex-1 min-h-0 overflow-y-auto">
          <div className="w-full flex flex-col gap-[20px] px-[13px] py-[16px]">
            {tabContent[activeTab]}
          </div>
        </div>

        {/* Footer: Reset as text, Done filled */}
        <div className="shrink-0 flex items-center justify-between gap-[16px] px-[13px] py-[12px] border-0 border-t-[1px] border-solid border-[#EBEEF0]">
          <Button
            type="text"
            onClick={handleReset}
            className="!h-[40px] !px-[10px] !rounded-[10px] !shadow-none !text-[16px] !font-semibold !text-[#1E293B] hover:!bg-[#F4F5F6]"
          >
            Reset
          </Button>
          <Button
            onClick={onClose}
            className="!h-[40px] !px-[14px] !rounded-[10px] !border-0 !shadow-none !bg-[#008484] hover:!bg-[#006f6f] !text-[16px] !font-semibold !text-white hover:!text-white"
          >
            Done
          </Button>
        </div>
      </div>
      <ReciterDrawer
        open={isReciterDrawerOpen}
        reciters={reciters}
        hasMore={false}
        isLoadingMore={isLoadingReciters}
        onLoadMore={() => {}}
        selectedOptionId={selectedReciterId}
        onClose={() => setIsReciterDrawerOpen(false)}
        search={search}
        onSearchChange={setSearch}
        onSelect={setSelectedReciterId}
      />
      <TranslationDrawer
        open={settingsView === 'translations'}
        groups={translationGroups}
        selectedIds={selectedTranslationIds}
        onClose={closeTranslationList}
        onChange={setSelectedTranslationIds}
      />
    </Drawer>
  );
}

export default SettingsDrawer;
