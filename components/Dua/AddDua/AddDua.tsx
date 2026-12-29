import React from 'react';
import SupplicationForm from '../../Shared/SupplicationForm/SupplicationForm';
import { addDua } from '../../../services/dua.service';

function AddDua() {
  return (
    <SupplicationForm
      type="DUA"
      heading="Create New Dua's"
      mutateFunction={addDua}
      titlePlaceholder="e.g. Dua before eating"
      arabicPlaceholder="بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ"
    />
  );
}

export default AddDua;
