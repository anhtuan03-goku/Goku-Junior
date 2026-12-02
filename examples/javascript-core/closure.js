export function createCounter(initialValue = 0) {
  let count = initialValue;
  return () => ++count;
}

export async function compareLoopBindings() {
  const varValues = [];
  const letValues = [];
  const pending = [];

  // Intentional var: callbacks share a single binding, whose final value is 3.
  for (var i = 0; i < 3; i++) {
    pending.push(new Promise((resolve) => {
      setTimeout(() => {
        varValues.push(i);
        resolve();
      }, 0);
    }));
  }

  for (let j = 0; j < 3; j++) {
    pending.push(new Promise((resolve) => {
      setTimeout(() => {
        letValues.push(j);
        resolve();
      }, 0);
    }));
  }

  await Promise.all(pending);
  return { varValues, letValues };
}
