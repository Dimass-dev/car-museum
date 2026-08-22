# Ferrari 458 Italia (Tipo F142) — 3D Digital Showroom

Интерактивная scrollytelling-экспозиция суперкара **Ferrari 458 Italia** работы ателье Pininfarina в высококонтрастной моторспорт-эстетике: 3D-сцена реального времени с отражающим студийным полом, круговой облет 360° на базе `GSAP ScrollTrigger`, анимированная телеметрия, инженерная галерея и живой конфигуратор Atelier Maranello.

## Технологический стек

- **React 18 + TypeScript + Vite 6**
- **Three.js + `@react-three/fiber` + `@react-three/drei`** — WebGL-шоурум, локальное декодирование Draco (`/draco/`), физический автомобильный лак (`MeshPhysicalMaterial` с clearcoat), процедурные студийные софтбоксы (`Environment` + `Lightformer` без внешних HDRI-запросов), `MeshReflectorMaterial` и `ContactShadows`
- **GSAP (`ScrollTrigger`) + Lenis** — плавный скролл, синхронизированный с `gsap.ticker`, управление 3D-камерой через изменяемый `ref` без `useState` на скролле
- **Framer Motion** — анимации смены глав, конфигуратора лакокрасочного покрытия, переключения ракурсов и формы бронирования
- **Tailwind CSS** — тёмная индустриальная палитра (`#0B0C0E` карбон, `#E4E7EC` титан, `#E11D2E` motorsport red)

## Разделы экспозиции

1. **Hero** — драматичный фронтальный ракурс 3/4, скоростная сетка и ключевые показатели (`3.4 с`, `570 л.с.`, `325 км/ч`, `9 000 об/мин`).
2. **360° Шоурум (Pinned ScrollTrigger)** — закреплённый круговой облет модели с живым радиальным индикатором угла (`000°–360°`) и тремя инженерными главами: Аэродинамика Pininfarina, Шасси и Brembo CCM, Силовая установка 4.5 V8 F136.
3. **Телеметрия производительности** — анимированные счётчики характеристик и шкала оборотов с красной зоной `9 000 об/мин`.
4. **Галерея инженерных деталей** — асимметричная редакционная сетка с GSAP-параллаксом и векторными CAD-схемами силуэта Pininfarina, кокпита с Manettino, 398-мм керамических тормозов Brembo и среднемоторной развесовки 42/58.
5. **Конфигуратор Atelier Maranello** — переключение 5 фирменных цветов (`Rosso Corsa`, `Giallo Modena`, `Nero Daytona`, `Grigio Silverstone`, `Blu Tour de France`), выбор отделки дисков и салона (`Графит Corsa` / `Кованый титан` / `Золото Scuderia`), смена ракурсов камеры и форма заявки на приватный показ.

## 3D-модель и атрибуция

- **Файл:** `public/models/car.glb` (~1.68 MB, `glTF 2.0` с `KHR_draco_mesh_compression`, 51 меш, 17 PBR-материалов, локальные декодеры в `public/draco/` без CDN-зависимостей)
- **Источник:** официальная высокодетализированная модель **Ferrari 458 Italia** из репозитория [`mrdoob/three.js`](https://github.com/mrdoob/three.js/blob/dev/examples/models/gltf/ferrari.glb)

## Запуск локально

```bash
npm install
npm run dev
```

Сборка для продакшена и проверка типов:

```bash
npx tsc --noEmit
npm run build
```
