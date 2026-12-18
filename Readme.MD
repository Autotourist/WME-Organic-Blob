# 📦 WME Organic Blob

[![Install from Greasy Fork](https://img.shields.io/badge/Install-Greasy%20Fork-670000?style=for-the-badge&logo=tampermonkey&logoColor=white)](https://greasyfork.org/ru/scripts/609392-wme-organic-blob)

| Example of a place and JB | Working with JB |
| :---: | :---: |
| <a href="https://raw.githubusercontent.com/Autotourist/WME-Organic-Blob/4b1e3cbe02ffaeef9a16b79d5d58990867ead7d5/OB-Example%20of%20a%20place%20and%20JB.png"><img src="https://raw.githubusercontent.com/Autotourist/WME-Organic-Blob/4b1e3cbe02ffaeef9a16b79d5d58990867ead7d5/OB-Example%20of%20a%20place%20and%20JB.png" width="100%"></a> | <a href="https://raw.githubusercontent.com/Autotourist/WME-Organic-Blob/4b1e3cbe02ffaeef9a16b79d5d58990867ead7d5/OB-JB_works.png"><img src="https://raw.githubusercontent.com/Autotourist/WME-Organic-Blob/4b1e3cbe02ffaeef9a16b79d5d58990867ead7d5/OB-JB_works.png" width="100%"></a> |
| **Place inside a roundabout of any shape** | **Example of working with notes** |
| <a href="https://raw.githubusercontent.com/Autotourist/WME-Organic-Blob/4b1e3cbe02ffaeef9a16b79d5d58990867ead7d5/OB-RA_inside_place.png"><img src="https://raw.githubusercontent.com/Autotourist/WME-Organic-Blob/4b1e3cbe02ffaeef9a16b79d5d58990867ead7d5/OB-RA_inside_place.png" width="100%"></a> | <a href="https://raw.githubusercontent.com/Autotourist/WME-Organic-Blob/4b1e3cbe02ffaeef9a16b79d5d58990867ead7d5/OB-working%20with%20notes.png"><img src="https://raw.githubusercontent.com/Autotourist/WME-Organic-Blob/4b1e3cbe02ffaeef9a16b79d5d58990867ead7d5/OB-working%20with%20notes.png" width="100%"></a> |
| **School zone sample** | |
| <a href="https://raw.githubusercontent.com/Autotourist/WME-Organic-Blob/d3142384d730fe3751495b6e1ac0595219d794b5/OB-School_zone.png"><img src="https://raw.githubusercontent.com/Autotourist/WME-Organic-Blob/d3142384d730fe3751495b6e1ac0595219d794b5/OB-School_zone.png" width="100%"></a> | |

🌐 **Languages:** [English](#english) | [Русский](#русский)

## English

### 📌 Overview

**WME Organic Blob** is a geometry assistant for the **Waze Map Editor (WME)** built on the official **WME SDK** and **Turf.js**. It adds a dedicated **📦 Organic Blob** tab to the left-side WME scripts panel, automatically displaying contextual tools when you select a supported object. Use it to organically fit Junction Boxes to road geometry, copy/paste JB turn configurations, reshape polygon areas (Venues, Map Comments, School Zones), smooth Venue corners, and generate roundabout POIs in one click.

### ✨ Features

#### 1. Junction Box (JB) Tools

* **Fit JB to Shape:** Automatically molds a **newly created** (unsaved) Junction Box to tightly and smoothly follow the road segments or roundabout inside it, cleaning up redundant vertices.

* **Smart Offset Sliders:** Automatically detects whether the JB contains a roundabout and shows the appropriate offset slider:

  * **Standard JB Offset:** `4m – 15m` (default `7m`)

  * **Roundabout JB Offset:** `2m – 10m` (default `2.5m`)

* **📋 Copy & 💾 Paste JB Properties:** Copy a JB's name and all its turn/route settings (instruction opcodes, lanes, restrictions, turn states, and turn guidance), then paste them into a newly created JB.

#### 2. Area Reshaping & Scaling (Venues, Map Comments, School Zones)

* **Reshape Area:** Select any roughly drawn polygon **Venue (POI)**, **Map Comment**, or **School Zone (Permanent Hazard)** to automatically reshape it around the road segments inside it (or fit a Venue cleanly inside a roundabout island).

  * Automatically removes polygon holes for Venues and School Zones.

  * Automatically trims terminal segment ends for School Zones.

  * Automatically assigns the `JUNCTION_INTERCHANGE` category when reshaping interchange Venues.

* **Smooth (Polygon Venues only):** Rounds sharp corners of a selected polygon Venue with a radius of up to `5m`, preserving its overall shape and straight edges.

* **Scale Edges (`➖` Shrink / `➕` Expand):** Uniformly expand or shrink any selected polygon area by a custom distance in meters (step from `0.5m`, default `1m`).

#### 3. Roundabout POI Creator

* Select any **roundabout segment or node** to create a `JUNCTION_INTERCHANGE` area POI matching the roundabout's exact geometry.

* **Inner / Outer Edge Mode:** Create the POI inside the roundabout by default, or enable **Outer edge** with a customizable offset (`1m – 10m`, default `5m`).

#### 4. Smart Sidebar UI & Compatibility

* **Native WME Sidebar Tab:** Located cleanly in the left-side scripts panel (**📦 Organic Blob**) with contextual controls and an idle hint when nothing is selected.

* **Automatic Localization:** Supports **English** and **Russian** based on your WME interface language.

* **Conflict Detection:** Automatically warns if `WME Perfect Roundabout` is active to prevent script conflicts.

* **Production & Beta Support:** Works on both standard WME and Beta WME without requiring WazeWrap.

### 💡 Tips & Important Workflows

#### 1. Rough-Drawing Areas (Venues, Map Comments, School Zones)

For all polygon shapes (Places/Venues, Map Comments, School Zones) **except Junction Boxes**, you can simply draw a rough area covering the desired road segments and then activate the script. It will automatically reshape the polygon to smoothly wrap around the enclosed segments using your chosen offset/scaling.

#### 2. Updating Existing (Locked) Junction Boxes

Reshaping a Junction Box is **only possible while creating it — before saving**. If you want to change the shape of an already-saved JB:

1. Select the existing JB and click **📋 Copy** to save its properties in the script.

2. Delete the old JB.

3. Draw a new roughly shaped JB covering the same intersection.

4. Adjust the offset slider and click **Fit JB to Shape**.

5. Click **💾 Paste** to restore the previously copied name and turn/route properties, then **save** your changes in WME.

> ⚠️ **Important:** Do **not** reload the page while recreating a JB! All copied properties are stored temporarily in the script's memory and will be lost upon page refresh. Always paste the properties into the new JB and save it first.
>
> ⚠️ **Warning:** Be sure to check all routes and instructions after pasting copied routes and instructions.

### 🚀 Installation

1. Install the [Tampermonkey](https://www.tampermonkey.net/) browser extension (Chrome, Edge, Firefox, Opera).

2. Click the button below to install the script from Greasy Fork:

   [![Install WME Organic Blob](https://img.shields.io/badge/Install%20from-Greasy%20Fork-670000?style=for-the-badge&logo=tampermonkey&logoColor=white)](https://greasyfork.org/ru/scripts/609392-wme-organic-blob)

3. Open or refresh **Waze Map Editor (WME)** and open the **📦 Organic Blob** tab in the left-side panel.

> **Note:** The script uses `@turf/turf` (`v7.2.0`), which is loaded automatically via `@require`.

### 📄 License & Info

* **Author:** Autotourist
* **License:** `GPL-3.0-or-later`

## Русский

### 📌 Описание

**WME Organic Blob** — это инструмент для работы с геометрией в **Waze Map Editor (WME)**, построенный на базе официального **WME SDK** и библиотеки **Turf.js**. Скрипт добавляет вкладку **📦 Organic Blob** в левую панель скриптов WME и автоматически отображает нужные инструменты при выделении подходящего объекта. Позволяет подгонять форму Junction Box под дороги, копировать и вставлять настройки маршрутов JB, изменять форму полигонов (мест, примечаний к карте, школьных зон), сглаживать углы полигональных мест и создавать POI для круговых развязок в один клик.

### ✨ Возможности

#### 1. Инструменты для Junction Box (JB)

* **Подогнать JB по форме:** Автоматически подгоняет **новый** (ещё не сохранённый) Junction Box по контуру сегментов дорог или кольца внутри него с оптимизацией лишних вершин.

* **Умные ползунки отступа:** Скрипт сам определяет, есть ли внутри JB круговое движение, и показывает нужную настройку:

  * **Отступ обычного JB:** `4м – 15м` (по умолчанию `7м`)

  * **Отступ JB кольца:** `2м – 10м` (по умолчанию `2.5м`)

* **📋 Копировать и 💾 Вставить:** Копирует название и все маршруты/манёвры JB (инструкции поворотов, полосы, ограничения, состояния и подсказки) для переноса в новый JB.

#### 2. Подгонка и масштабирование областей (Места, Примечания, Школьные зоны)

* **Подогнать Место / Область:** Выделите грубо нарисованный полигон **Места (POI)**, **Примечания к карте (Map Comment)** или **Школьной зоны (School Zone)**, чтобы автоматически подогнать его форму под находящиеся внутри сегменты дорог (или аккуратно вписать POI внутрь кольца).

  * Автоматически удаляет внутренние «дыры» полигона для Мест и Школьных зон.

  * Корректно укорачивает крайние концы сегментов для Школьных зон.

  * Автоматически добавляет категорию `JUNCTION_INTERCHANGE` при подгонке POI развязки.

* **Сгладить (только для полигональных Мест):** Аккуратно сглаживает углы выбранного полигонального места с радиусом не более `5м`, сохраняя его общую форму и прямые стороны.

* **Сдвиг краев (`➖` Уменьшить / `➕` Увеличить):** Позволяет равномерно сжать или расширить любой выбранный полигон на заданное расстояние в метрах (шаг от `0.5м`, по умолчанию `1м`).

#### 3. Создание POI по форме кольца

* Выделите любой **сегмент или узел кругового движения**, чтобы создать полигон места (`JUNCTION_INTERCHANGE`) точно по форме кольца.

* **Край снаружи:** По умолчанию POI создаётся внутри кольца, но можно включить опцию **Край снаружи** и задать отступ от `1м` до `10м` (по умолчанию `5м`).

#### 4. Удобство и совместимость

* **Вкладка в левой панели WME:** Панель управления размещена на вкладке скриптов (**📦 Organic Blob**) и автоматически подстраивается под выбранный объект (а в режиме ожидания показывает подсказку).

* **Автоматическая локализация:** Поддерживает **русский** и **английский** языки интерфейса WME.

* **Проверка конфликтов:** Предупреждает, если одновременно включён скрипт `WME Perfect Roundabout`.

* **Поддержка Production и Beta:** Работает в основном и Beta-редакторе WME, не требует WazeWrap.

### 💡 Подсказки и важные правила работы

#### 1. Грубая отрисовка областей (Места, Примечания на карте, Школьные зоны)

Для всех форм (места, примечания на карте, школьные зоны), **кроме JB**, вы можете просто набросать грубую территорию с включёнными в неё сегментами, а затем активировать скрипт. Скрипт изменит форму, красиво обтекая включённые сегменты с указанным отступом/масштабом.

#### 2. Изменение формы уже сохранённого JB

Изменение формы JB возможно **только во время создания JB — до его сохранения**. Если вы хотите изменить форму уже сохранённого JB:

1. Выделите существующий JB и нажмите **📋 Копировать**, чтобы сохранить его свойства в скрипте.

2. Удалите старый JB.

3. Создайте новый JB грубой формы поверх той же развязки.

4. Настройте отступ и примените скрипт (**Подогнать JB по форме**).

5. Нажмите **💾 Вставить**, чтобы вернуть ранее скопированные свойства и маршруты, и **сохраните** JB в WME.

> ⚠️ **Важно:** Если вы перезагрузите страницу в момент пересоздания JB, все скопированные свойства в памяти скрипта удалятся. Поэтому сначала обязательно вставьте свойства в новый JB и сохраните его.
>
> ⚠️ **Предупреждение:** Обязательно проверьте маршруты и указания после вставки скопированных маршрутов и указаний.

### 🚀 Установка

1. Установите расширение [Tampermonkey](https://www.tampermonkey.net/) для вашего браузера (Chrome, Edge, Firefox, Opera).

2. Нажмите на кнопку ниже, чтобы установить скрипт с Greasy Fork:

   [![Установить с Greasy Fork](https://img.shields.io/badge/Установить%20с-Greasy%20Fork-670000?style=for-the-badge&logo=tampermonkey&logoColor=white)](https://greasyfork.org/ru/scripts/609392-wme-organic-blob)

3. Откройте или обновите **Waze Map Editor (WME)** и перейдите на вкладку **📦 Organic Blob** в левой панели.

> **Примечание:** Скрипт использует библиотеку `@turf/turf` (`v7.2.0`), которая загружается автоматически.

### 📄 Лицензия и информация

* **Автор:** Autotourist
* **Лицензия:** `GPL-3.0-or-later`
