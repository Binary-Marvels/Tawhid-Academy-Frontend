import React from 'react';
import SupplicationForm from '../../Shared/SupplicationForm/SupplicationForm';
import { addKalma } from '../../../services/kalma.service';

function AddKalma() {
  return (
    <SupplicationForm
      type="KALMA"
      heading="Create New Kalma's"
      mutateFunction={addKalma}
      titlePlaceholder="1st Kalma Taiyaba"
      arabicPlaceholder="لَا إِلَٰهَ إِلَّا ٱللَّٰهُ مُحَمَّدٌ رَسُولُ ٱللَّٰهِ"
    />
  );
}

export default AddKalma;
