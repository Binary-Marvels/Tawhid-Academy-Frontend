import React from 'react';
import slotColors from '../../../utils/slotTypeColors';

function Tags({ tag }: { tag: string }) {
  const slotTypeColor = (slotColors as Record<string, string>)[tag];

  return (
    <div
      className="text-text_color flex flex-col my-0 py-1 text-[12px] px-3.5 h-max w-max rounded-3xl"
      style={
        slotTypeColor
          ? { backgroundColor: slotTypeColor, color: '#ffffff' }
          : { backgroundColor: '#F2F2F2' }
      }
    >
      {tag}
    </div>
  );
}

export default Tags;
