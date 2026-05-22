import { useState, useCallback } from 'react';

const ARRAY_SIZE = 30;

function generateRandomArray() {
  return Array.from({ length: ARRAY_SIZE }, () =>
    Math.floor(Math.random() * 90) + 10
  );
}

export function useArray() {
  const [array, setArray] = useState(generateRandomArray);

  const resetArray = useCallback(() => {
    setArray(generateRandomArray());
  }, []);

  return { array, setArray, resetArray };
}