import { createMockApi } from './mockApi.js';
import { fetchSequential, fetchParallel, loadDashboard } from './dashboard.js';
import { runEventLoop } from './eventLoop.js';
import { createCounter, compareLoopBindings } from './closure.js';

console.log('\n--- API success: loading true -> data -> loading false ---');
await loadDashboard(createMockApi());
console.log('\n--- API failure: loading true -> error -> loading false ---');
await loadDashboard(createMockApi({ failResource: 'posts' }));

console.log('\n--- Sequential vs parallel: two independent requests, 150ms each ---');
const api = createMockApi();
console.time('Sequential');
console.log(await fetchSequential(api));
console.timeEnd('Sequential');
console.time('Parallel');
console.log(await fetchParallel(api));
console.timeEnd('Parallel');

console.log('\n--- Event loop: predict the logs before running ---');
await runEventLoop();

console.log('\n--- Closure: independent counters and var vs let ---');
const first = createCounter();
const second = createCounter();
console.log('Counters:', first(), first(), second()); // 1, 2, 1
console.log(await compareLoopBindings()); // var: [3, 3, 3], let: [0, 1, 2]
