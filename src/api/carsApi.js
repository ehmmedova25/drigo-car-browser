import cars from '../data/cars.json';

const MIN_DELAY_MS = 800;
const MAX_DELAY_MS = 1200;
const FAILURE_RATE = 0.2;

export function getCars({ forceFail } = {}) {
  const delay = MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS);

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const shouldFail = forceFail ?? Math.random() < FAILURE_RATE;
      if (shouldFail) {
        reject(new Error('Could not load cars. The server might be busy — please try again.'));
      } else {
        resolve(cars);
      }
    }, delay);
  });
}
