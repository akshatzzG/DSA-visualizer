export function getInsertionSortSteps(arr) {
  const steps = [];
  const array = [...arr];
  const n = array.length;

  for (let i = 1; i < n; i++) {
    let j = i;

    while (j > 0 && array[j - 1] > array[j]) {
      steps.push({
        array: [...array],
        comparing: [j - 1, j],
        sorted: Array.from({ length: i }, (_, k) => k),
        swapped: true,
      });

      [array[j - 1], array[j]] = [array[j], array[j - 1]];
      j--;
    }

    steps.push({
      array: [...array],
      comparing: [j],
      sorted: Array.from({ length: i + 1 }, (_, k) => k),
      swapped: false,
    });
  }

  steps.push({
    array: [...array],
    comparing: [],
    sorted: Array.from({ length: n }, (_, k) => k),
    swapped: false,
  });

  return steps;
}