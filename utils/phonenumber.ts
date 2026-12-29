const normalizePhoneNumber = (e: any) => {
    let inputValue = e.target.value;

    inputValue = inputValue.replace(/[^+\d]|(?!^)\+/g, '');

    if (!inputValue || /^\+?\d*$/.test(inputValue)) {
      return inputValue;
    }

    const validPart = inputValue.match(/^\+?\d*/)[0];
    const additionalDigits = inputValue.replace(/^\+?\d*/, '');
    return validPart + additionalDigits;
  };

export default normalizePhoneNumber;
