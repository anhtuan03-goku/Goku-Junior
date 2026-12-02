// Predict the order before running this function in a browser or Node.js.
export function runEventLoop(log = console.log) {
  return new Promise((resolve) => {
    log('1. sync start');
    setTimeout(() => {
      log('6. timer');
      resolve();
    }, 0);

    Promise.resolve().then(() => log('4. promise.then'));
    (async () => {
      log('2. async before await');
      await Promise.resolve();
      log('5. async after await');
    })();
    log('3. sync end');
  });
}
