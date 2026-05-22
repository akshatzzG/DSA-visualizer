// Yeh function sorting ke SAARE steps pehle se calculate kar leta hai
// Phir hum unhe ek-ek karke animate karte hain

export function getBubbleSortSteps(arr) {
  const steps = [];
  const array = [...arr]; // original array copy karo
  const n = array.length;

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      // Yeh step: j aur j+1 compare ho rahe hain
      steps.push({
        array: [...array],
        comparing: [j, j + 1],
        sorted: Array.from({ length: i }, (_, k) => n - 1 - k),
        swapped: false,
      });

      if (array[j] > array[j + 1]) {
        // Swap karo
        [array[j], array[j + 1]] = [array[j + 1], array[j]];

        steps.push({
          array: [...array],
          comparing: [j, j + 1],
          sorted: Array.from({ length: i }, (_, k) => n - 1 - k),
          swapped: true,
        });
      }
    }
  }

  // Final state — sab sorted
  steps.push({
    array: [...array],
    comparing: [],
    sorted: Array.from({ length: n }, (_, k) => k),
    swapped: false,
  });

  return steps;
}