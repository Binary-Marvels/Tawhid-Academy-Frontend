import React from 'react';
import LmsCard from '../Shared/LmsCard/LmsCard';

function CardList({ list }: any) {
  return (
    <div className="ant-collapse-content-box">
      <div className="flex w-full h-full justify-start items-center flex-wrap gap-[20px]">
        {list?.map((item: any) => (
          <LmsCard card={item} type="courses" key={item?.id} />
        ))}
      </div>
    </div>
  );
}

export default CardList;
