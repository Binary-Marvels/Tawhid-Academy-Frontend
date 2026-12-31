import React, { useMemo, useState } from 'react';
import {
  Checkbox, Drawer, Input, Tooltip, message,
} from 'antd';
import { InfoCircleOutlined, SearchOutlined } from '@ant-design/icons';
import { SETTINGS_SEARCH, SettingsListHeader } from './SettingsShared';
import { MushafTranslationGroup } from '../../../interface/mushaf.interface';
import { matchesSearch } from '../../../utils/searchText';

const TRANSLATION_INFO_TEXT = 'Translation provided by IslamHouse.com';
// the verses api returns at most 5 translations at a time
const MAX_TRANSLATIONS = 5;

function TranslationDrawer({
  open,
  groups,
  selectedIds,
  onClose,
  onChange,
}: {
  open: boolean;
  groups: MushafTranslationGroup[];
  selectedIds: string[];
  onClose: () => void;
  onChange: (ids: string[]) => void;
}) {
  const [search, setSearch] = useState('');

  // search by translator or language name
  const visibleGroups = useMemo(() => {
    if (!search.trim()) return groups;
    return groups
      .map((group) => (matchesSearch(search, group.language)
        ? group
        : {
          ...group,
          options: group.options.filter((o) => matchesSearch(search, o.name, group.language)),
        }))
      .filter((group) => group.options.length > 0);
  }, [groups, search]);

  // keep the order the translations were picked in; the search hides options, it does not drop them
  const handleChange = (visibleChecked: string[]) => {
    const visibleIds = new Set(visibleGroups.flatMap((group) => group.options.map((o) => o.id)));
    const kept = selectedIds.filter((id) => !visibleIds.has(id) || visibleChecked.includes(id));
    const added = visibleChecked.filter((id) => !selectedIds.includes(id));
    const next = [...kept, ...added];
    if (next.length > MAX_TRANSLATIONS) {
      message.warning(`You can select up to ${MAX_TRANSLATIONS} translations`);
      return;
    }
    onChange(next);
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      placement="right"
      closable={false}
      width="100%"
      mask={false}
      getContainer={false}
      rootStyle={{ position: 'absolute' }}
      zIndex={10}
      styles={{
        wrapper: { boxShadow: 'none' },
        content: { borderRadius: 0, padding: 0, overflow: 'hidden' },
        body: { padding: 0 },
      }}
    >
      <div className="h-full flex flex-col bg-white">
        <SettingsListHeader
          title="Translations"
          onBack={onClose}
          closeLabel="Close translation selection"
        />

        <div className="shrink-0 px-[13px] pt-[12px] pb-[8px]">
          <Input
            prefix={<SearchOutlined className="text-[16px] text-[#666666]" />}
            placeholder="Search Translations"
            aria-label="Search translations"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            allowClear
            className={SETTINGS_SEARCH}
          />
        </div>

        {/* grouped by language, like quran.com */}
        <div className="min-h-0 flex-1 overflow-y-auto px-[13px] pb-[16px]">
          <Checkbox.Group
            value={selectedIds}
            onChange={(values) => handleChange(values as string[])}
            className="!flex !w-full !flex-col"
          >
            {!visibleGroups.length && (
              <span className="pt-[8px] text-[15px] text-[#666666]">No translations found</span>
            )}
            {visibleGroups.map((group) => (
              <div key={group.language} className="flex flex-col pt-[12px]">
                <span className="pb-[6px] text-[16px] leading-[22px] font-semibold text-[#1E293B]">
                  {group.language}
                </span>
                {group.options.map((option) => (
                  <Checkbox
                    key={option.id}
                    value={option.id}
                    className="!m-0 !flex !w-full !items-center !py-[6px] [&_.ant-checkbox+span]:!pl-[10px] [&_.ant-checkbox+span]:!text-[15px] [&_.ant-checkbox+span]:!leading-[20px] [&_.ant-checkbox+span]:!text-[#1E293B] [&_.ant-checkbox-inner]:!rounded-[4px] [&_.ant-checkbox-checked_.ant-checkbox-inner]:!border-[#F1AB16] [&_.ant-checkbox-checked_.ant-checkbox-inner]:!bg-[#F1AB16]"
                  >
                    <span className="flex items-center gap-[6px]">
                      <span className="min-w-0 break-words">{option.name}</span>
                      {option.info && (
                        <Tooltip title={TRANSLATION_INFO_TEXT} placement="top" zIndex={2000}>
                          <InfoCircleOutlined className="text-[12px] text-[#F1AB16]" />
                        </Tooltip>
                      )}
                    </span>
                  </Checkbox>
                ))}
              </div>
            ))}
          </Checkbox.Group>
        </div>
      </div>
    </Drawer>
  );
}

export default TranslationDrawer;
