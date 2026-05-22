export function getSelectionSortSteps(arr) {
  const steps = [];
  const array = [...arr];
  const n = array.length;
  const sorted = [];

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;

    for (let j = i + 1; j < n; j++) {
      steps.push({
        array: [...array],
        comparing: [minIdx, j],
        minIndex: minIdx,
        sorted: [...sorted],
        swapped: false,
      });

      if (array[j] < array[minIdx]) {
        minIdx = j;
      }
    }

    if (minIdx !== i) {
      [array[i], array[minIdx]] = [array[minIdx], array[i]];
      steps.push({
        array: [...array],
        comparing: [i, minIdx],
        minIndex: i,
        sorted: [...sorted],
        swapped: true,
      });
    }

    sorted.push(i);
  }

  sorted.push(n - 1);
  steps.push({
    array: [...array],
    comparing: [],
    minIndex: -1,
    sorted: Array.from({ length: n }, (_, k) => k),
    swapped: false,
  });

  return steps;
}