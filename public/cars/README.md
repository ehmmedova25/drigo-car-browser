Car photos, one per car `id` from `src/data/cars.json`.

To add or change one: drop the file here, then add/update its entry in the
`carPhotos` lookup at the top of `src/components/CarCard.jsx`, e.g.:

```js
const carPhotos = {
  1: '/cars/1.webp',
  2: '/cars/2.jpeg',
  ...
};
```

All 12 cars in `cars.json` have a photo here; every id must stay mapped.
