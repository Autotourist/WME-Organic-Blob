// ==UserScript==
// @name         WME Organic Blob
// @namespace    https://github.com/Autotourist/WME-Organic-Blob
// @version      2026.12.18.2
// @license      GPL-3.0-or-later
// @description  Fit JBs to shape, create POIs, and reshape areas in WME
// @author       Autotourist
// @match        https://www.waze.com/*/editor*
// @match        https://www.waze.com/editor*
// @match        https://beta.waze.com/*/editor*
// @match        https://beta.waze.com/editor*
// @require      https://cdn.jsdelivr.net/npm/@turf/turf@7.2.0/turf.min.js
// @grant        unsafeWindow
// @icon         data:image/svg+xml;charset=utf-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='%231e88e5'/><text x='32' y='34' dominant-baseline='central' text-anchor='middle' fill='white' font-family='sans-serif' font-size='34' font-weight='bold'>Ат</text></svg>
// ==/UserScript==

/* global getWmeSdk */
/* global turf */

(function () {
    'use strict';

    let sdk;
    let uiPanel;
    let statusMessage;
    let warningMessage;

    let jbToolsDiv, btnJB, btnCopyJB, btnPasteJB;
    let raPoiDiv, chkOuterEdge, sliderOffset, lblOffset, btnCreatePoi;
    let venueToolsDiv, btnReshapeVenue, btnSmoothVenue;

    let jbBackup = null;
    let lang = 'en';

    const dict = {
        en: {
            tabName: '📦 Organic Blob',
            title: '📦 WME Organic Blob',
            idleHint: 'Select a Junction Box, Roundabout, Area Venue, Map Comment, or School Zone to display tools.',
            fitJBShape: 'Fit JB to Shape',
            copy: '📋 Copy',
            paste: '💾 Paste',
            createPoi: 'Create POI by Shape',
            outerEdge: 'Outer edge',
            offset: 'Offset:',
            reshapePoi: 'Reshape Area',
            smoothVenue: 'Smooth',
            scaleShape: 'Scale edges',
            shrink: 'Shrink',
            expand: 'Expand',
            jbLocked: '<b>❌ Shape locked by Waze</b><br/>Copy -> Delete -> Draw New -> Fit & Paste',
            jbNewReady: '<b style="color:#2ca02c">New JB selected!</b><br/>Ready to fit.',
            jbOffset: 'JB Offset: ',
            jbRaOffset: 'Roundabout JB Offset: ',
            venueReady: 'Select a roughly drawn Venue to reshape it.',
            mcReady: 'Map Comment ready to reshape.',
            hzReady: 'School Zone ready to reshape.',
            raReady: 'Roundabout selected. Create POI?',
            copied: '<b style="color:#2ca02c">✅ Copied: {0} routes.</b>',
            jbNoRoutes: '<b style="color:#d62728">⚠️ No routes found!</b><br><span style="font-size:10px; color:#777;">(Omni-scan found {1} raw turns, 0 matched JB)</span>',
            pasted: '<b style="color:#2ca02c">✅ Pasted: {0}/{1} routes.</b>',
            jbPasteWarning: 'Be sure to check all routes and instructions after pasting copied routes and instructions.',
            fitted: '<b style="color:#2ca02c">✅ Shape fitted!</b>',
            smoothed: '<b style="color:#2ca02c">✅ Corners smoothed!</b>',
            smoothError: '<b style="color:#d62728">⚠️ Cannot smooth this shape!</b>',
            noSegments: '<b style="color:#d62728">⚠️ No segments entirely inside!</b>',
            poiCreated: '<b style="color:#2ca02c">✅ POI Created!</b>',
            conflict: 'Script Conflict',
            disableScript: 'Please disable it to avoid errors.',
            shrinkError: '<b style="color:#d62728">⚠️ Cannot shrink further!</b>',
            errCopy: '<b style="color:#d62728">⚠️ Copy Error</b>',
            errPaste: '<b style="color:#d62728">⚠️ Paste Error</b>',
            moreScripts: 'More scripts by Autotourist ↗'
        },
        ru: {
            tabName: '📦 Organic Blob',
            title: '📦 WME Organic Blob',
            idleHint: 'Выберите Junction Box, кольцо, площадное Место, примечание на карте или школьную зону, чтобы открыть инструменты.',
            fitJBShape: 'Подогнать JB по форме',
            copy: '📋 Копировать',
            paste: '💾 Вставить',
            createPoi: 'Создать место по форме',
            outerEdge: 'Край снаружи',
            offset: 'Отступ:',
            reshapePoi: 'Подогнать Место',
            smoothVenue: 'Сгладить',
            scaleShape: 'Сдвиг краев',
            shrink: 'Уменьшить',
            expand: 'Увеличить',
            jbLocked: '<b>❌ Форма заблокирована</b><br/>Скопируй -> Удали -> Нарисуй -> Подогони',
            jbNewReady: '<b style="color:#2ca02c">Новый JB выбран!</b><br/>Готов к подгонке.',
            jbOffset: 'Отступ обычного JB: ',
            jbRaOffset: 'Отступ JB кольца: ',
            venueReady: 'Место готово к изменению геометрии.',
            mcReady: 'Примечание готово к изменению геометрии.',
            hzReady: 'Школьная зона готова к изменению.',
            raReady: 'Кольцо выбрано. Создать POI?',
            copied: '<b style="color:#2ca02c">✅ Скопировано: {0} маршрутов.</b>',
            jbNoRoutes: '<b style="color:#d62728">⚠️ Маршруты не найдены!</b><br><span style="font-size:10px; color:#777;">(Omni-scan нашел {1} маневров, но ни один не подошел к JB)</span>',
            pasted: '<b style="color:#2ca02c">✅ Вставлено: {0}/{1} маршрутов.</b>',
            jbPasteWarning: 'Обязательно проверьте маршруты и указания после вставки скопированных маршрутов и указаний.',
            fitted: '<b style="color:#2ca02c">✅ Форма подогнана!</b>',
            smoothed: '<b style="color:#2ca02c">✅ Углы сглажены!</b>',
            smoothError: '<b style="color:#d62728">⚠️ Не удалось сгладить форму!</b>',
            noSegments: '<b style="color:#d62728">⚠️ Внутри нет целых сегментов!</b>',
            poiCreated: '<b style="color:#2ca02c">✅ Место создано!</b>',
            conflict: 'Конфликт скриптов',
            disableScript: 'Выключите его, чтобы избежать ошибок.',
            shrinkError: '<b style="color:#d62728">⚠️ Нельзя уменьшить сильнее!</b>',
            errCopy: '<b style="color:#d62728">⚠️ Ошибка копирования</b>',
            errPaste: '<b style="color:#d62728">⚠️ Ошибка вставки</b>',
            moreScripts: 'Другие скрипты от Autotourist ↗'
        }
    };

    function t(key, ...args) {
        let str = dict[lang][key] || dict['en'][key] || key;
        args.forEach((arg, i) => { str = str.replace(`{${i}}`, arg); });
        return str;
    }

    function setStatus(html) {
        if (html) {
            statusMessage.innerHTML = html;
            statusMessage.style.display = 'block';
        } else {
            statusMessage.innerHTML = '';
            statusMessage.style.display = 'none';
        }
    }

    async function init() {
        await unsafeWindow.SDK_INITIALIZED;
        sdk = getWmeSdk({ scriptId: 'wme-organic-blob', scriptName: 'WME Organic Blob' });
        await sdk.Events.once({ eventName: 'wme-ready' });

        if (unsafeWindow.I18n && unsafeWindow.I18n.locale && unsafeWindow.I18n.locale.toLowerCase().startsWith('ru')) {
            lang = 'ru';
        }

        injectCSS();
        await buildUI();
        checkSelection();

        sdk.Events.on({ eventName: 'wme-selection-changed', eventHandler: checkSelection });
    }

    function injectCSS() {
        const style = document.createElement('style');
        style.innerHTML = `
            #wme-smartbox-panel {
                width: 100%;
                box-sizing: border-box;
                background: #ffffff;
                border: 1px solid #d5e5eb;
                border-radius: 8px;
                display: flex;
                flex-direction: column;
                font-family: "Rubik", "Helvetica Neue", Helvetica, Arial, sans-serif;
                margin-top: 4px;
            }
            #wme-sb-header {
                background: linear-gradient(135deg, #f39c12 0%, #d35400 100%);
                color: white;
                padding: 10px 12px;
                font-weight: bold;
                user-select: none;
                text-align: center;
                border-radius: 8px 8px 0 0;
            }
            #wme-sb-body { padding: 12px; display: flex; flex-direction: column; gap: 12px; }
            .sb-btn {
                width: 100%; background: #008cc9; color: white; border: none;
                padding: 10px 12px; border-radius: 6px; cursor: pointer; font-weight: 600;
                transition: background 0.2s, transform 0.1s;
                box-sizing: border-box;
            }
            .sb-btn:hover:not(:disabled) { background: #0076a8; }
            .sb-btn:active:not(:disabled) { transform: scale(0.98); }
            .sb-btn:disabled { background: #ccc; cursor: not-allowed; }
            .sb-btn-jb { background: #16a085; }
            .sb-btn-jb:hover:not(:disabled) { background: #12876f; }
            .sb-btn-smooth { background: #27ae60; }
            .sb-btn-smooth:hover:not(:disabled) { background: #219150; }
            .sb-btn-sm { background: #f4f6f8; border: 1px solid #dcdcdc; padding: 6px; border-radius: 6px; flex: 1; cursor: pointer; }
            .sb-btn-sm:hover:not(:disabled) { background: #e2e6ea; }
            .sb-flex { display: flex; gap: 6px; align-items: center; }
            #wme-sb-status { background: #f9f9f9; padding: 10px; border-radius: 6px; font-size: 12px; display: none; line-height: 1.4; }
            #wme-sb-conflict-warning { background: #fff3cd; color: #856404; padding: 10px; border-radius: 6px; font-size: 11px; display: none; border: 1px solid #ffeeba; }
            #wme-smartbox-panel input[type=range] { width: 100%; }
        `;
        document.head.appendChild(style);
    }

    async function mountToSidebar(panelElement) {
        if (sdk && sdk.Sidebar && typeof sdk.Sidebar.registerScriptTab === 'function') {
            const { tabLabel, tabPane } = await sdk.Sidebar.registerScriptTab();
            tabLabel.innerText = t('tabName');
            tabLabel.title = t('title');
            tabPane.style.padding = '8px';
            tabPane.appendChild(panelElement);
            return;
        }

        // Fallback for legacy sidebar DOM if Sidebar SDK is unavailable
        const injectLegacyTab = () => {
            const userTabs = document.getElementById('user-info');
            if (!userTabs) return setTimeout(injectLegacyTab, 500);
            const navTabs = userTabs.getElementsByClassName('nav-tabs')[0];
            const tabContent = userTabs.getElementsByClassName('tab-content')[0];
            if (!navTabs || !tabContent) return setTimeout(injectLegacyTab, 500);
            if (document.getElementById('sidepanel-organic-blob')) return;

            const newTab = document.createElement('li');
            newTab.innerHTML = `<a href="#sidepanel-organic-blob" data-toggle="tab" title="${t('title')}">${t('tabName')}</a>`;
            navTabs.appendChild(newTab);

            const addon = document.createElement('div');
            addon.id = 'sidepanel-organic-blob';
            addon.className = 'tab-pane';
            addon.style.padding = '8px';
            addon.appendChild(panelElement);
            tabContent.appendChild(addon);
        };
        injectLegacyTab();
    }

    async function buildUI() {
        uiPanel = document.createElement('div');
        uiPanel.id = 'wme-smartbox-panel';

        const titleBar = document.createElement('div');
        titleBar.id = 'wme-sb-header';
        titleBar.innerText = t('title');
        uiPanel.appendChild(titleBar);

        const body = document.createElement('div');
        body.id = 'wme-sb-body';

        warningMessage = document.createElement('div');
        warningMessage.id = 'wme-sb-conflict-warning';
        body.appendChild(warningMessage);

        jbToolsDiv = document.createElement('div');
        jbToolsDiv.style.display = 'none';
        btnJB = document.createElement('button');
        btnJB.className = 'sb-btn sb-btn-jb';
        btnJB.innerText = t('fitJBShape');
        btnJB.onclick = () => processSmartShape();
        jbToolsDiv.appendChild(btnJB);

        let cpDiv = document.createElement('div');
        cpDiv.className = 'sb-flex';
        cpDiv.style.marginTop = '8px';
        btnCopyJB = document.createElement('button');
        btnCopyJB.className = 'sb-btn-sm';
        btnCopyJB.innerText = t('copy');
        btnCopyJB.onclick = copyJBProps;
        btnPasteJB = document.createElement('button');
        btnPasteJB.className = 'sb-btn-sm';
        btnPasteJB.innerText = t('paste');
        btnPasteJB.onclick = pasteJBProps;
        cpDiv.appendChild(btnCopyJB);
        cpDiv.appendChild(btnPasteJB);
        jbToolsDiv.appendChild(cpDiv);

        let jbOffsetRow = document.createElement('div');
        jbOffsetRow.id = 'jbOffsetRow';
        jbOffsetRow.style.marginTop = '15px';
        jbOffsetRow.style.padding = '8px';
        jbOffsetRow.style.background = '#f2f4f7';
        jbOffsetRow.style.borderRadius = '6px';

        let jbOffsetLbl = document.createElement('label');
        jbOffsetLbl.style.fontSize = '12px';
        jbOffsetLbl.style.fontWeight = 'bold';
        jbOffsetLbl.style.display = 'block';
        jbOffsetLbl.style.marginBottom = '4px';

        let jbOffsetVal = document.createElement('span');
        jbOffsetVal.id = 'jbOffsetVal';
        jbOffsetVal.style.color = '#2196f3';
        jbOffsetVal.style.marginLeft = '4px';
        jbOffsetVal.innerText = '7';

        jbOffsetLbl.innerText = t('jbOffset');
        jbOffsetLbl.appendChild(jbOffsetVal);
        jbOffsetLbl.appendChild(document.createTextNode(' м'));

        let jbOffsetSlider = document.createElement('input');
        jbOffsetSlider.type = 'range';
        jbOffsetSlider.id = 'jbOffsetSlider';
        jbOffsetSlider.min = '4';
        jbOffsetSlider.max = '15';
        jbOffsetSlider.step = '0.5';
        jbOffsetSlider.value = '7';
        jbOffsetSlider.style.width = '100%';
        jbOffsetSlider.style.cursor = 'pointer';

        jbOffsetSlider.oninput = (e) => { jbOffsetVal.innerText = e.target.value; };

        jbOffsetRow.appendChild(jbOffsetLbl);
        jbOffsetRow.appendChild(jbOffsetSlider);
        jbToolsDiv.appendChild(jbOffsetRow);

        let jbRaOffsetRow = document.createElement('div');
        jbRaOffsetRow.id = 'jbRaOffsetRow';
        jbRaOffsetRow.style.marginTop = '15px';
        jbRaOffsetRow.style.padding = '8px';
        jbRaOffsetRow.style.background = '#f2f4f7';
        jbRaOffsetRow.style.borderRadius = '6px';
        jbRaOffsetRow.style.display = 'none';

        let jbRaOffsetLbl = document.createElement('label');
        jbRaOffsetLbl.style.fontSize = '12px';
        jbRaOffsetLbl.style.fontWeight = 'bold';
        jbRaOffsetLbl.style.display = 'block';
        jbRaOffsetLbl.style.marginBottom = '4px';

        let jbRaOffsetVal = document.createElement('span');
        jbRaOffsetVal.id = 'jbRaOffsetVal';
        jbRaOffsetVal.style.color = '#2196f3';
        jbRaOffsetVal.style.marginLeft = '4px';
        jbRaOffsetVal.innerText = '2.5';

        jbRaOffsetLbl.innerText = t('jbRaOffset');
        jbRaOffsetLbl.appendChild(jbRaOffsetVal);
        jbRaOffsetLbl.appendChild(document.createTextNode(' м'));

        let jbRaOffsetSlider = document.createElement('input');
        jbRaOffsetSlider.type = 'range';
        jbRaOffsetSlider.id = 'jbRaOffsetSlider';
        jbRaOffsetSlider.min = '2';
        jbRaOffsetSlider.max = '10';
        jbRaOffsetSlider.step = '0.5';
        jbRaOffsetSlider.value = '2.5';
        jbRaOffsetSlider.style.width = '100%';
        jbRaOffsetSlider.style.cursor = 'pointer';

        jbRaOffsetSlider.oninput = (e) => { jbRaOffsetVal.innerText = e.target.value; };

        jbRaOffsetRow.appendChild(jbRaOffsetLbl);
        jbRaOffsetRow.appendChild(jbRaOffsetSlider);
        jbToolsDiv.appendChild(jbRaOffsetRow);

        body.appendChild(jbToolsDiv);

        venueToolsDiv = document.createElement('div');
        venueToolsDiv.style.display = 'none';
        btnReshapeVenue = document.createElement('button');
        btnReshapeVenue.className = 'sb-btn';
        btnReshapeVenue.innerText = t('reshapePoi');
        btnReshapeVenue.onclick = () => processSmartShape();
        venueToolsDiv.appendChild(btnReshapeVenue);

        btnSmoothVenue = document.createElement('button');
        btnSmoothVenue.className = 'sb-btn sb-btn-smooth';
        btnSmoothVenue.style.marginTop = '8px';
        btnSmoothVenue.style.display = 'none';
        btnSmoothVenue.innerText = t('smoothVenue');
        btnSmoothVenue.onclick = smoothSelectedVenue;
        venueToolsDiv.appendChild(btnSmoothVenue);

        let scaleRow = document.createElement('div');
        scaleRow.className = 'sb-flex';
        scaleRow.style.marginTop = '8px';
        let lblScale = document.createElement('span');
        lblScale.innerText = t('scaleShape') + ':';
        lblScale.style.fontSize = '12px';
        lblScale.style.flex = '1';

        let stepInput = document.createElement('input');
        stepInput.type = 'number';
        stepInput.value = '1';
        stepInput.min = '0.5';
        stepInput.step = '0.5';
        stepInput.style.width = '45px';
        stepInput.style.fontSize = '12px';
        stepInput.style.padding = '2px';
        let lblM = document.createElement('span');
        lblM.innerText = 'm';
        lblM.style.fontSize = '12px';

        let btnShrink = document.createElement('button');
        btnShrink.className = 'sb-btn-sm';
        btnShrink.innerHTML = '➖';
        btnShrink.title = t('shrink');
        btnShrink.style.flex = '0';
        btnShrink.style.padding = '4px 8px';
        btnShrink.onclick = () => scaleSelectedFeature(-parseFloat(stepInput.value));

        let btnExpand = document.createElement('button');
        btnExpand.className = 'sb-btn-sm';
        btnExpand.innerHTML = '➕';
        btnExpand.title = t('expand');
        btnExpand.style.flex = '0';
        btnExpand.style.padding = '4px 8px';
        btnExpand.onclick = () => scaleSelectedFeature(parseFloat(stepInput.value));

        scaleRow.appendChild(lblScale);
        scaleRow.appendChild(stepInput);
        scaleRow.appendChild(lblM);
        scaleRow.appendChild(btnShrink);
        scaleRow.appendChild(btnExpand);
        venueToolsDiv.appendChild(scaleRow);

        body.appendChild(venueToolsDiv);

        raPoiDiv = document.createElement('div');
        raPoiDiv.style.display = 'none';

        let row1 = document.createElement('div');
        row1.className = 'sb-flex';
        chkOuterEdge = document.createElement('input');
        chkOuterEdge.type = 'checkbox';
        let lblOuter = document.createElement('label');
        lblOuter.innerText = t('outerEdge');
        lblOuter.style.fontSize = '12px';
        row1.appendChild(chkOuterEdge);
        row1.appendChild(lblOuter);
        raPoiDiv.appendChild(row1);

        let row2 = document.createElement('div');
        row2.style.fontSize = '12px';
        row2.style.marginTop = '6px';
        lblOffset = document.createElement('span');
        lblOffset.innerText = t('offset') + ' 5m';
        sliderOffset = document.createElement('input');
        sliderOffset.type = 'range';
        sliderOffset.min = '1';
        sliderOffset.max = '10';
        sliderOffset.value = '5';
        sliderOffset.disabled = true;
        sliderOffset.oninput = (e) => lblOffset.innerText = t('offset') + ` ${e.target.value}m`;
        chkOuterEdge.onchange = (e) => sliderOffset.disabled = !e.target.checked;
        row2.appendChild(lblOffset);
        row2.appendChild(sliderOffset);
        raPoiDiv.appendChild(row2);

        btnCreatePoi = document.createElement('button');
        btnCreatePoi.className = 'sb-btn';
        btnCreatePoi.style.marginTop = '8px';
        btnCreatePoi.innerText = t('createPoi');
        btnCreatePoi.onclick = createRoundaboutPOI;
        raPoiDiv.appendChild(btnCreatePoi);
        body.appendChild(raPoiDiv);

        statusMessage = document.createElement('div');
        statusMessage.id = 'wme-sb-status';
        body.appendChild(statusMessage);

        // Author profile footer link
        const authorFooter = document.createElement('div');
        Object.assign(authorFooter.style, {
            marginTop: '4px',
            paddingTop: '10px',
            borderTop: '1px solid #e0e0e0',
            textAlign: 'center',
            fontSize: '11.5px'
        });
        const authorLink = document.createElement('a');
        authorLink.href = lang === 'ru'
            ? 'https://greasyfork.org/ru/users/1670546-autotourist'
            : 'https://greasyfork.org/en/users/1670546-autotourist';
        authorLink.target = '_blank';
        authorLink.rel = 'noopener noreferrer';
        authorLink.textContent = t('moreScripts');
        Object.assign(authorLink.style, {
            color: '#1e88e5',
            textDecoration: 'none',
            fontWeight: '500'
        });
        authorLink.addEventListener('mouseenter', () => { authorLink.style.textDecoration = 'underline'; });
        authorLink.addEventListener('mouseleave', () => { authorLink.style.textDecoration = 'none'; });
        authorFooter.appendChild(authorLink);
        body.appendChild(authorFooter);

        uiPanel.appendChild(body);
        await mountToSidebar(uiPanel);
    }

    function checkConflicts() {
        let conflicting = [];
        if (document.getElementById('wme-perfect-ra-panel')) conflicting.push('WME Perfect Roundabout');

        if (conflicting.length > 0) {
            warningMessage.innerHTML = `<b>⚠️ ${t('conflict')}:</b><br>${conflicting.join(', ')}<br><br>${t('disableScript')}`;
            warningMessage.style.display = 'block';
        } else {
            warningMessage.style.display = 'none';
        }
    }

    function checkSelection() {
        try {
            checkConflicts();
            const selection = sdk.Editing.getSelection();
            jbToolsDiv.style.display = 'none';
            venueToolsDiv.style.display = 'none';
            if (btnSmoothVenue) btnSmoothVenue.style.display = 'none';
            raPoiDiv.style.display = 'none';
            if (btnPasteJB) btnPasteJB.disabled = !jbBackup;

            if (!selection || !selection.ids || selection.ids.length === 0) {
                setStatus(t('idleHint'));
                return;
            }

            const W = unsafeWindow.W;
            const type = selection.objectType;
            const firstId = selection.ids[0];

            if (type === 'junction' || type === 'bigJunction') {
                jbToolsDiv.style.display = 'block';
                let nativeJB = W.model.bigJunctions.getObjectById(firstId);

                let hasRA = false;
                if (nativeJB && nativeJB.attributes && nativeJB.attributes.segIDs) {
                    for (let sid of nativeJB.attributes.segIDs) {
                        let nativeS = W.model.segments.getObjectById(sid);
                        if (nativeS && nativeS.attributes && nativeS.attributes.junctionID) {
                            hasRA = true; break;
                        }
                    }
                }

                let jbOffsetRow = document.getElementById('jbOffsetRow');
                let jbRaOffsetRow = document.getElementById('jbRaOffsetRow');

                if (jbOffsetRow) {
                    jbOffsetRow.style.display = hasRA ? 'none' : 'block';
                }
                if (jbRaOffsetRow) {
                    jbRaOffsetRow.style.display = hasRA ? 'block' : 'none';
                }

                if (nativeJB && nativeJB.attributes && nativeJB.attributes.id < 0) {
                    setStatus(t('jbNewReady'));
                    btnJB.disabled = false;
                } else {
                    setStatus(t('jbLocked'));
                    btnJB.disabled = true;
                }
                return;
            }

            if (type === 'venue' || type === 'mapComment' || type === 'permanentHazard') {
                let nativeObj;
                if (type === 'venue') {
                    nativeObj = W.model.venues.getObjectById(firstId);
                } else if (type === 'mapComment') {
                    nativeObj = W.model.mapComments.getObjectById(firstId);
                } else if (type === 'permanentHazard') {
                    nativeObj = W.model.permanentHazards.getObjectById(firstId);
                }

                if (!nativeObj) {
                    setStatus(t('idleHint'));
                    return;
                }

                let objGeo = null;
                try {
                    objGeo = nativeObj.attributes.geoJSONGeometry || (nativeObj.geometry ? W.userscripts.toGeoJSONGeometry(nativeObj.geometry) : null);
                } catch(e) {
                    setStatus(t('idleHint'));
                    return;
                }

                if (!objGeo || (objGeo.type !== 'Polygon' && objGeo.type !== 'MultiPolygon')) {
                    setStatus(t('idleHint'));
                    return;
                }

                let statusT = t('venueReady');
                if (type === 'mapComment') statusT = t('mcReady');
                if (type === 'permanentHazard') statusT = t('hzReady');

                venueToolsDiv.style.display = 'block';
                if (btnSmoothVenue) {
                    btnSmoothVenue.style.display = (type === 'venue') ? 'block' : 'none';
                }
                setStatus(statusT);
                return;
            }

            let raId = null;
            if (type === 'segment') {
                const seg = sdk.DataModel.Segments.getById({ segmentId: firstId });
                if (seg && seg.junctionId) raId = seg.junctionId;
            } else if (type === 'node') {
                const node = sdk.DataModel.Nodes.getById({ nodeId: firstId });
                if (node && node.connectedSegmentIds) {
                    for (let segId of node.connectedSegmentIds) {
                        const seg = sdk.DataModel.Segments.getById({ segmentId: segId });
                        if (seg && seg.junctionId) { raId = seg.junctionId; break; }
                    }
                }
            }

            if (raId) {
                raPoiDiv.style.display = 'block';
                setStatus(t('raReady'));
                raPoiDiv.dataset.raid = raId;
            } else {
                setStatus(t('idleHint'));
            }
        } catch (err) {
            console.error("WME Organic Blob checkSelection Error:", err);
        }
    }

    function getSegmentsInside(objGeo, isJB) {
        const W = unsafeWindow.W;
        if (!objGeo) return [];

        let searchPoly;
        try {
            if (objGeo.type === 'Polygon') {
                searchPoly = turf.polygon(objGeo.coordinates);
            } else if (objGeo.type === 'MultiPolygon') {
                searchPoly = turf.multiPolygon(objGeo.coordinates);
            } else {
                searchPoly = turf.feature(objGeo);
            }
        } catch(e) {
            return [];
        }

        let innerLines = [];

        Object.values(W.model.segments.objects).forEach(seg => {
            if (!seg || (!seg.geometry && !(seg.attributes && seg.attributes.geoJSONGeometry))) return;

            let geo;
            try {
                geo = seg.attributes.geoJSONGeometry || W.userscripts.toGeoJSONGeometry(seg.geometry);
            } catch(e) {
                return;
            }

            if (!geo || !geo.coordinates || geo.coordinates.length < 2) return;

            if (isJB) {
                let isInside = true;
                for (let pt of geo.coordinates) {
                    if (!turf.booleanPointInPolygon(turf.point(pt), searchPoly)) {
                        isInside = false; break;
                    }
                }
                if (isInside) innerLines.push(geo.coordinates);
            } else {
                let line = turf.lineString(geo.coordinates);

                let intersects;
                try {
                    intersects = turf.lineIntersect(line, searchPoly);
                } catch(e) {
                    return;
                }

                if (intersects.features.length === 0) {
                    if (turf.booleanPointInPolygon(turf.point(geo.coordinates[0]), searchPoly)) {
                        innerLines.push(geo.coordinates);
                    }
                } else {
                    let splitLines;
                    try {
                        splitLines = turf.lineSplit(line, searchPoly);
                    } catch (e) {
                        try { splitLines = turf.lineSplit(line, intersects); } catch (e) { splitLines = null; }
                    }

                    if (splitLines && splitLines.features && splitLines.features.length > 1) {
                        turf.featureEach(splitLines, function(feature) {
                            let len = turf.length(feature);
                            if (len > 0.001) {
                                let mid = turf.along(feature, len / 2);
                                if (turf.booleanPointInPolygon(mid, searchPoly)) {
                                    innerLines.push(feature.geometry.coordinates);
                                }
                            }
                        });
                    } else {
                        let currentPiece = [];
                        geo.coordinates.forEach(pt => {
                            if (turf.booleanPointInPolygon(turf.point(pt), searchPoly)) {
                                currentPiece.push(pt);
                            } else {
                                if (currentPiece.length > 1) innerLines.push(currentPiece);
                                currentPiece = [];
                            }
                        });
                        if (currentPiece.length > 1) innerLines.push(currentPiece);
                    }
                }
            }
        });
        return innerLines;
    }

    function formatAndCleanGeometry(bufferedPoly, isRoundabout = false) {
        if (!bufferedPoly || !bufferedPoly.geometry) return null;
        if (bufferedPoly.type === 'FeatureCollection') bufferedPoly = bufferedPoly.features[0];

        if (bufferedPoly.geometry.type === 'MultiPolygon') {
            let maxArea = -1;
            let bestPoly = bufferedPoly.geometry.coordinates[0];
            bufferedPoly.geometry.coordinates.forEach(coords => {
                try {
                    let p = turf.polygon(coords);
                    let a = turf.area(p);
                    if (a > maxArea) { maxArea = a; bestPoly = coords; }
                } catch(e) {}
            });
            bufferedPoly.geometry = { type: 'Polygon', coordinates: bestPoly };
        }

        if (!bufferedPoly.geometry.coordinates || !bufferedPoly.geometry.coordinates[0]) return null;

        let coords = bufferedPoly.geometry.coordinates[0];

        let cleaned = [coords[0]];
        for (let i = 1; i < coords.length - 1; i++) {
            let prev = cleaned[cleaned.length - 1];
            let curr = coords[i];
            let next = coords[i + 1];

            let dist = turf.distance(prev, curr, {units: 'meters'});

            let b1 = turf.bearing(prev, curr);
            let b2 = turf.bearing(curr, next);
            let diff = Math.abs(b2 - b1);
            if (diff > 180) diff = 360 - diff;

            let keep = false;

            if (diff > 15) {
                if (dist > 0.5) keep = true;
            } else if (diff > 2) {
                if (dist > 2.0) keep = true;
            } else {
                if (dist > 30.0) keep = true;
            }

            if (keep) {
                cleaned.push(curr);
            }
        }

        cleaned.push(coords[coords.length - 1]);

        return { type: 'Polygon', coordinates: [cleaned] };
    }

    function removeHolesFromGeometry(geometry) {
        if (!geometry || !geometry.type) return geometry;
        if (geometry.type === 'Polygon') {
            return { type: 'Polygon', coordinates: [geometry.coordinates[0]] };
        }
        if (geometry.type === 'MultiPolygon') {
            return { type: 'MultiPolygon', coordinates: geometry.coordinates.map(polygon => [polygon[0]]) };
        }
        return geometry;
    }

    function safeUpdateFeatureGeometry(nativeObj, newGeoJson, newOlGeom) {
        const W = unsafeWindow.W;
        let UpdateObject = null;
        if (W.Action && W.Action.UpdateObject) {
            UpdateObject = W.Action.UpdateObject;
        } else {
            try { UpdateObject = unsafeWindow.require("Waze/Action/UpdateObject"); } catch(e) {}
            if (!UpdateObject) {
                try { UpdateObject = unsafeWindow.require("Waze/Model/Graph/Actions/UpdateObject"); } catch(e) {}
            }
        }
        if (UpdateObject) {
            W.model.actionManager.add(new UpdateObject(nativeObj, { geoJSONGeometry: newGeoJson, geometry: newOlGeom }));
            return true;
        }

        let UpdateFeatureGeometry = null;
        try { UpdateFeatureGeometry = unsafeWindow.require("Waze/Action/UpdateFeatureGeometry"); } catch(e) {}
        if (UpdateFeatureGeometry) {
            let modelList = null;
            if (nativeObj.type === 'venue') modelList = W.model.venues;
            else if (nativeObj.type === 'mapComment') modelList = W.model.mapComments;
            else if (nativeObj.type === 'permanentHazard') modelList = W.model.permanentHazards;

            if (modelList) {
                W.model.actionManager.add(new UpdateFeatureGeometry(nativeObj, modelList, nativeObj.geometry, newOlGeom));
                return true;
            }
        }
        return false;
    }

    function smoothSelectedVenue() {
        const W = unsafeWindow.W;
        const selection = sdk.Editing.getSelection();
        if (!selection || !selection.ids || selection.ids.length === 0) return;
        if (selection.objectType !== 'venue') return;

        const objId = selection.ids[0];
        const nativeObj = W.model.venues.getObjectById(objId);
        if (!nativeObj) return;

        let objGeo = null;
        try {
            objGeo = nativeObj.attributes.geoJSONGeometry || (nativeObj.geometry ? W.userscripts.toGeoJSONGeometry(nativeObj.geometry) : null);
        } catch(e) {
            setStatus(t('smoothError'));
            return;
        }

        if (!objGeo || (objGeo.type !== 'Polygon' && objGeo.type !== 'MultiPolygon')) {
            setStatus(t('smoothError'));
            return;
        }

        let ring = null;
        if (objGeo.type === 'Polygon' && objGeo.coordinates && objGeo.coordinates[0]) {
            ring = objGeo.coordinates[0];
        } else if (objGeo.type === 'MultiPolygon' && objGeo.coordinates && objGeo.coordinates[0] && objGeo.coordinates[0][0]) {
            ring = objGeo.coordinates[0][0];
        }

        if (!ring || ring.length < 4) {
            setStatus(t('smoothError'));
            return;
        }

        const pts = ring.slice();
        const first = pts[0];
        const last = pts[pts.length - 1];
        if (first[0] === last[0] && first[1] === last[1]) {
            pts.pop();
        }

        const n = pts.length;
        if (n < 3) {
            setStatus(t('smoothError'));
            return;
        }

        const MAX_RADIUS_M = 5.0;
        const ARC_STEPS = 5;
        const smoothedRing = [];

        for (let i = 0; i < n; i++) {
            const prev = pts[(i - 1 + n) % n];
            const curr = pts[i];
            const next = pts[(i + 1) % n];

            const len1 = turf.distance(prev, curr, { units: 'meters' });
            const len2 = turf.distance(curr, next, { units: 'meters' });

            const b1 = turf.bearing(prev, curr);
            const b2 = turf.bearing(curr, next);
            let diff = Math.abs(b2 - b1);
            if (diff > 180) diff = 360 - diff;

            if (diff < 12 || len1 < 0.5 || len2 < 0.5) {
                smoothedRing.push(curr);
                continue;
            }

            const radius = Math.min(MAX_RADIUS_M, len1 * 0.35, len2 * 0.35);
            const bIn = turf.bearing(curr, prev);
            const bOut = turf.bearing(curr, next);

            const pA = turf.destination(curr, radius, bIn, { units: 'meters' }).geometry.coordinates;
            const pB = turf.destination(curr, radius, bOut, { units: 'meters' }).geometry.coordinates;

            for (let s = 0; s <= ARC_STEPS; s++) {
                const u = s / ARC_STEPS;
                const inv = 1 - u;
                const lon = inv * inv * pA[0] + 2 * inv * u * curr[0] + u * u * pB[0];
                const lat = inv * inv * pA[1] + 2 * inv * u * curr[1] + u * u * pB[1];
                smoothedRing.push([lon, lat]);
            }
        }

        if (smoothedRing.length < 3) {
            setStatus(t('smoothError'));
            return;
        }

        smoothedRing.push([smoothedRing[0][0], smoothedRing[0][1]]);

        const newGeoJson = { type: 'Polygon', coordinates: [smoothedRing] };
        const newOlGeom = W.userscripts.toOLGeometry(newGeoJson);

        let updated = false;
        if (sdk.DataModel && sdk.DataModel.Venues && typeof sdk.DataModel.Venues.updateVenue === 'function') {
            try {
                sdk.DataModel.Venues.updateVenue({ venueId: objId.toString(), geometry: newGeoJson });
                updated = true;
            } catch(e) {}
        }
        if (!updated) {
            safeUpdateFeatureGeometry(nativeObj, newGeoJson, newOlGeom);
        }

        setStatus(t('smoothed'));
    }

    function scaleSelectedFeature(offsetDist) {
        const W = unsafeWindow.W;
        const selection = sdk.Editing.getSelection();
        if (!selection || !selection.ids || selection.ids.length === 0) return;
        const type = selection.objectType;
        if (type !== 'venue' && type !== 'mapComment' && type !== 'permanentHazard') return;

        let objId = selection.ids[0];
        let nativeObj;

        if (type === 'venue') {
            nativeObj = W.model.venues.getObjectById(objId);
        } else if (type === 'mapComment') {
            nativeObj = W.model.mapComments.getObjectById(objId);
        } else if (type === 'permanentHazard') {
            nativeObj = W.model.permanentHazards.getObjectById(objId);
        }

        if (!nativeObj) return;

        let objGeo = null;
        try {
            objGeo = nativeObj.attributes.geoJSONGeometry || (nativeObj.geometry ? W.userscripts.toGeoJSONGeometry(nativeObj.geometry) : null);
        } catch(e) {
            setStatus(t('shrinkError'));
            return;
        }

        if (!objGeo || (objGeo.type !== 'Polygon' && objGeo.type !== 'MultiPolygon')) {
            setStatus(t('shrinkError'));
            return;
        }

        let currentFeature = turf.feature(objGeo);

        let buffered;
        try {
            buffered = turf.buffer(currentFeature, offsetDist, { units: 'meters', steps: 16 });
        } catch(e) {
            setStatus(t('shrinkError'));
            return;
        }

        if (!buffered || !buffered.geometry || !buffered.geometry.coordinates || buffered.geometry.coordinates.length === 0) {
            setStatus(t('shrinkError'));
            return;
        }

        let newGeoJson = formatAndCleanGeometry(buffered, false);

        if (!newGeoJson || !newGeoJson.coordinates || newGeoJson.coordinates[0].length < 4) {
            setStatus(t('shrinkError'));
            return;
        }

        if (type === 'venue' || type === 'permanentHazard') {
            newGeoJson = removeHolesFromGeometry(newGeoJson);
        }

        const newOlGeom = W.userscripts.toOLGeometry(newGeoJson);

        if (type === 'venue') {
            let updated = false;
            if (sdk.DataModel && sdk.DataModel.Venues && typeof sdk.DataModel.Venues.updateVenue === 'function') {
                try { sdk.DataModel.Venues.updateVenue({ venueId: objId.toString(), geometry: newGeoJson }); updated = true; } catch(e) {}
            }
            if (!updated) {
                safeUpdateFeatureGeometry(nativeObj, newGeoJson, newOlGeom);
            }
        } else if (type === 'mapComment') {
            let updated = false;
            if (sdk.DataModel && sdk.DataModel.MapComments && typeof sdk.DataModel.MapComments.updateMapComment === 'function') {
                try { sdk.DataModel.MapComments.updateMapComment({ mapCommentId: objId.toString(), geometry: newGeoJson }); updated = true; } catch(e) {}
            }
            if (!updated) {
                safeUpdateFeatureGeometry(nativeObj, newGeoJson, newOlGeom);
            }
        } else if (type === 'permanentHazard') {
            let updated = false;
            if (sdk.DataModel && sdk.DataModel.PermanentHazards && typeof sdk.DataModel.PermanentHazards.updateSchoolZone === 'function') {
                try {
                    sdk.DataModel.PermanentHazards.updateSchoolZone({ schoolZoneId: objId, geometry: newGeoJson });
                    updated = true;
                } catch (e) {}
            }
            if (!updated) {
                safeUpdateFeatureGeometry(nativeObj, newGeoJson, newOlGeom);
            }
        }

        setStatus(t('fitted'));
    }

    function getShortenedLines(coordsArray, shortenDist) {
        if (!coordsArray || coordsArray.length === 0) return [];

        let endPoints = [];
        coordsArray.forEach((coords, idx) => {
            if (coords && coords.length >= 2) {
                endPoints.push({ pt: coords[0], segIdx: idx, isStart: true });
                endPoints.push({ pt: coords[coords.length - 1], segIdx: idx, isStart: false });
            }
        });

        let terminalPoints = [];
        for (let i = 0; i < endPoints.length; i++) {
            let isShared = false;
            for (let j = 0; j < endPoints.length; j++) {
                if (i !== j) {
                    if (turf.distance(endPoints[i].pt, endPoints[j].pt, {units: 'meters'}) < 0.5) {
                        isShared = true;
                        break;
                    }
                }
            }
            if (!isShared) terminalPoints.push(endPoints[i]);
        }

        let shortened = [];
        coordsArray.forEach((coords, idx) => {
            if (!coords || coords.length < 2) return;
            try {
                let line = turf.lineString(coords);
                let len = turf.length(line, {units: 'meters'});

                let isStartTerminal = terminalPoints.some(tp => tp.segIdx === idx && tp.isStart);
                let isEndTerminal = terminalPoints.some(tp => tp.segIdx === idx && !tp.isStart);

                if (!isStartTerminal && !isEndTerminal) {
                    shortened.push(coords);
                    return;
                }

                let safeCut = shortenDist + 1;

                let trimStart = isStartTerminal ? Math.min(safeCut, len * 0.4) : 0;
                let trimEnd = isEndTerminal ? Math.min(safeCut, len * 0.4) : 0;

                let sliceStart = trimStart;
                let sliceEnd = len - trimEnd;

                if (sliceStart >= sliceEnd) {
                    shortened.push(coords);
                } else {
                    let sliced = turf.lineSliceAlong(line, sliceStart, sliceEnd, {units: 'meters'});
                    shortened.push(sliced.geometry.coordinates);
                }
            } catch(e) {
                shortened.push(coords);
            }
        });
        return shortened;
    }

    function processSmartShape() {
        const W = unsafeWindow.W;

        function getRoundaboutPolygon(juncId) {
            const junc = W.model.junctions.getObjectById(juncId);
            if (!junc || !junc.attributes.segIDs || junc.attributes.segIDs.length === 0) return null;

            let segs = junc.attributes.segIDs.map(id => W.model.segments.getObjectById(id)).filter(s => s);
            if (segs.length === 0) return null;

            let orderedCoords = [];
            let currentSeg = segs[0];
            let usedSegs = new Set([currentSeg.attributes.id]);

            let currentNodeId = currentSeg.attributes.toNodeID;
            let coords = currentSeg.attributes.geoJSONGeometry ? currentSeg.attributes.geoJSONGeometry.coordinates : W.userscripts.toGeoJSONGeometry(currentSeg.geometry).coordinates;
            orderedCoords.push(...coords);

            for (let i = 0; i < segs.length - 1; i++) {
                let nextSeg = segs.find(s => !usedSegs.has(s.attributes.id) && (s.attributes.fromNodeID === currentNodeId || s.attributes.toNodeID === currentNodeId));
                if (!nextSeg) break;

                usedSegs.add(nextSeg.attributes.id);
                let nextCoords = nextSeg.attributes.geoJSONGeometry ? nextSeg.attributes.geoJSONGeometry.coordinates : W.userscripts.toGeoJSONGeometry(nextSeg.geometry).coordinates;

                if (nextSeg.attributes.fromNodeID === currentNodeId) {
                    orderedCoords.push(...nextCoords.slice(1));
                    currentNodeId = nextSeg.attributes.toNodeID;
                } else {
                    orderedCoords.push(...nextCoords.slice().reverse().slice(1));
                    currentNodeId = nextSeg.attributes.fromNodeID;
                }
            }

            if (orderedCoords.length > 0) {
                let firstPt = orderedCoords[0];
                let lastPt = orderedCoords[orderedCoords.length - 1];
                if (firstPt[0] !== lastPt[0] || firstPt[1] !== lastPt[1]) {
                    orderedCoords.push([...firstPt]);
                }

                if (orderedCoords.length < 4) return null;

                try {
                    return turf.polygon([orderedCoords]);
                } catch(e) {
                    return null;
                }
            }
            return null;
        }

        const selection = sdk.Editing.getSelection();
        if (!selection || !selection.ids || selection.ids.length === 0) return;

        const type = selection.objectType;
        let objId = selection.ids[0];
        let nativeObj;
        let isJB = false;
        let isPoly = false;

        if (type === 'junction' || type === 'bigJunction') {
            nativeObj = W.model.bigJunctions.getObjectById(objId);
            isJB = true;
        } else if (type === 'venue') {
            nativeObj = W.model.venues.getObjectById(objId);
            isPoly = true;
        } else if (type === 'mapComment') {
            nativeObj = W.model.mapComments.getObjectById(objId);
            isPoly = true;
        } else if (type === 'permanentHazard') {
            nativeObj = W.model.permanentHazards.getObjectById(objId);
            isPoly = true;
        }

        if (!nativeObj) return;

        let objGeo = null;
        try {
            objGeo = nativeObj.attributes.geoJSONGeometry || (nativeObj.geometry ? W.userscripts.toGeoJSONGeometry(nativeObj.geometry) : null);
        } catch(e) {}

        if (isPoly && (!objGeo || (objGeo.type !== 'Polygon' && objGeo.type !== 'MultiPolygon'))) return;

        let hasRA = false;
        let raIds = [];
        let raPoly = null;

        if (isJB && nativeObj.attributes && nativeObj.attributes.segIDs) {
            for (let sid of nativeObj.attributes.segIDs) {
                let nativeS = W.model.segments.getObjectById(sid);
                if (nativeS && nativeS.attributes && nativeS.attributes.junctionID) {
                    hasRA = true;
                    if (!raIds.includes(nativeS.attributes.junctionID)) {
                        raIds.push(nativeS.attributes.junctionID);
                    }
                }
            }
        } else if (type === 'venue' && objGeo && objGeo.coordinates && objGeo.coordinates[0]) {
            let centerPt;
            try { centerPt = turf.centroid(objGeo); } catch(e) {}
            if (!centerPt && objGeo.coordinates[0][0]) {
                centerPt = turf.point(objGeo.coordinates[0][0]);
            }

            for (let junc of Object.values(W.model.junctions.objects)) {
                if (junc && junc.attributes && junc.attributes.segIDs && junc.attributes.segIDs.length > 0) {

                    let centerPoly = getRoundaboutPolygon(junc.attributes.id);

                    if (centerPoly) {
                        let isInside = false;

                        let poiArea = 0;
                        let raArea = 0;
                        try {
                            poiArea = turf.area(objGeo);
                            raArea = turf.area(centerPoly);
                        } catch(e) {}

                        if (poiArea < raArea) {
                            if (centerPt && turf.booleanPointInPolygon(centerPt, centerPoly)) {
                                isInside = true;
                            } else {
                                try {
                                    for (let pt of objGeo.coordinates[0]) {
                                        if (turf.booleanPointInPolygon(turf.point(pt), centerPoly)) {
                                            isInside = true; break;
                                        }
                                    }
                                } catch(e) {}
                            }
                        }

                        if (isInside) {
                            let hasOtherSegments = false;
                            let raBounds = turf.bbox(centerPoly);

                            for (let seg of Object.values(W.model.segments.objects)) {
                                if (junc.attributes.segIDs.includes(seg.attributes.id)) continue;
                                let sGeo = seg.attributes.geoJSONGeometry || (seg.geometry ? W.userscripts.toGeoJSONGeometry(seg.geometry) : null);
                                if (!sGeo || !sGeo.coordinates || sGeo.coordinates.length < 2) continue;

                                let sBounds = turf.bbox(turf.lineString(sGeo.coordinates));
                                if (sBounds[0] > raBounds[2] || sBounds[2] < raBounds[0] || sBounds[1] > raBounds[3] || sBounds[3] < raBounds[1]) continue;

                                let line = turf.lineString(sGeo.coordinates);
                                let len = turf.length(line, {units: 'meters'});
                                if (len > 0) {
                                    let p25 = turf.along(line, len * 0.25, {units: 'meters'});
                                    let p50 = turf.along(line, len * 0.50, {units: 'meters'});
                                    let p75 = turf.along(line, len * 0.75, {units: 'meters'});

                                    if (turf.booleanPointInPolygon(p25, centerPoly) || turf.booleanPointInPolygon(p50, centerPoly) || turf.booleanPointInPolygon(p75, centerPoly)) {
                                        hasOtherSegments = true;
                                        break;
                                    }
                                }
                            }

                            if (!hasOtherSegments) {
                                hasRA = true;
                                raIds.push(junc.attributes.id);
                                raPoly = centerPoly;
                                break;
                            }
                        }
                    }
                }
            }
        }

        let newGeoJson;

        if (hasRA) {
            let buffered;
            if (isPoly && raPoly) {
                try {
                    buffered = turf.buffer(raPoly, -1, { units: 'meters', steps: 16 });
                    if (!buffered || !buffered.geometry || !buffered.geometry.coordinates.length) {
                        buffered = raPoly;
                    }
                } catch(e) {
                    buffered = raPoly;
                }
                newGeoJson = formatAndCleanGeometry(buffered, true);
            } else {
                let raLines = [];
                let includedSegs = new Set();

                raIds.forEach(id => {
                    const ra = W.model.junctions.getObjectById(id);
                    if (ra && ra.attributes && ra.attributes.segIDs) {
                        ra.attributes.segIDs.forEach(sid => {
                            let s = sdk.DataModel.Segments.getById({ segmentId: sid });
                            if (s && s.geometry) {
                                raLines.push(s.geometry.coordinates);
                                includedSegs.add(sid);
                            }
                        });
                    }
                });

                if (isJB && nativeObj.attributes && nativeObj.attributes.segIDs) {
                    nativeObj.attributes.segIDs.forEach(sid => {
                        if (!includedSegs.has(sid)) {
                            let s = sdk.DataModel.Segments.getById({ segmentId: sid });
                            if (s && s.geometry) {
                                raLines.push(s.geometry.coordinates);
                                includedSegs.add(sid);
                            }
                        }
                    });
                }

                let linesFeature = turf.multiLineString(raLines);
                let raSliderEl = document.getElementById('jbRaOffsetSlider');
                let offset = raSliderEl ? parseFloat(raSliderEl.value) : 2.5;
                try {
                    let expanded = turf.buffer(linesFeature, offset + 15, { units: 'meters', steps: 16 });
                    buffered = turf.buffer(expanded, -15, { units: 'meters', steps: 16 });
                } catch(e) {
                    buffered = turf.buffer(linesFeature, offset, { units: 'meters', steps: 16 });
                }
                newGeoJson = formatAndCleanGeometry(buffered, true);
            }
        } else {
            let innerLines = getSegmentsInside(objGeo, isJB);
            if (innerLines.length === 0) {
                setStatus(t('noSegments'));
                return;
            }

            let buffered;

            if (type === 'permanentHazard') {
                let shortLines = getShortenedLines(innerLines, 4);
                let linesFeature = turf.multiLineString(shortLines);
                buffered = turf.buffer(linesFeature, 4, { units: 'meters', steps: 16 });
            } else if (isPoly) {
                let linesFeature = turf.multiLineString(innerLines);
                try {
                    let expanded = turf.buffer(linesFeature, 5 + 20, { units: 'meters', steps: 16 });
                    buffered = turf.buffer(expanded, -20, { units: 'meters', steps: 16 });
                } catch(e) {
                    buffered = turf.buffer(linesFeature, 5, { units: 'meters', steps: 16 });
                }
            } else {
                let sliderEl = document.getElementById('jbOffsetSlider');
                let dynamicOffset = sliderEl ? parseFloat(sliderEl.value) : 7;

                let linesFeature = turf.multiLineString(innerLines);
                try {
                    let expanded = turf.buffer(linesFeature, dynamicOffset + 16, { units: 'meters', steps: 16 });
                    buffered = turf.buffer(expanded, -16, { units: 'meters', steps: 16 });
                } catch(e) {
                    buffered = turf.buffer(linesFeature, dynamicOffset, { units: 'meters', steps: 16 });
                }
            }

            newGeoJson = formatAndCleanGeometry(buffered, false);
        }

        if (!newGeoJson) return;

        if (type === 'venue' || type === 'permanentHazard') {
            newGeoJson = removeHolesFromGeometry(newGeoJson);
        }

        const newOlGeom = W.userscripts.toOLGeometry(newGeoJson);

        if (isJB) {
            let actions = [];
            if (typeof W.model.actionManager.getActions === 'function') {
                actions = W.model.actionManager.getActions() || [];
            } else if (W.model.actionManager.unsavedActions) {
                actions = W.model.actionManager.unsavedActions;
            }
            if (!Array.isArray(actions)) actions = [];

            const addAction = actions.find(a => a.actionName === 'ADD_BIG_JUNCTION' && a.bigJunction && a.bigJunction.attributes.id === nativeObj.attributes.id);
            if (addAction) {
                nativeObj.attributes.geoJSONGeometry = newGeoJson;
                nativeObj.attributes.geometry = newOlGeom;
                const createAction = addAction.getSubActions().find(a => a.actionName === 'CREATE_OBJECT');
                if (createAction) createAction.attributes.geoJSONGeometry = newGeoJson;
                W.model.bigJunctions.trigger("objectschanged", [nativeObj]);
                setStatus(t('fitted'));
            }
        } else if (type === 'venue') {
            let updated = false;
            if (sdk.DataModel && sdk.DataModel.Venues && typeof sdk.DataModel.Venues.updateVenue === 'function') {
                try { sdk.DataModel.Venues.updateVenue({ venueId: objId.toString(), geometry: newGeoJson }); updated = true; } catch(e) {}
            }
            if (!updated) {
                safeUpdateFeatureGeometry(nativeObj, newGeoJson, newOlGeom);
            }
            if (nativeObj.attributes && nativeObj.attributes.categories && !nativeObj.attributes.categories.includes("JUNCTION_INTERCHANGE")) {
                let UpdateObj = null;
                if (W.Action && W.Action.UpdateObject) UpdateObj = W.Action.UpdateObject;
                else {
                    try { UpdateObj = unsafeWindow.require("Waze/Action/UpdateObject"); } catch(e) {}
                }
                if (UpdateObj) W.model.actionManager.add(new UpdateObj(nativeObj, { categories: ["JUNCTION_INTERCHANGE"] }));
            }
            setStatus(t('fitted'));
        } else if (type === 'mapComment') {
            let updated = false;
            if (sdk.DataModel && sdk.DataModel.MapComments && typeof sdk.DataModel.MapComments.updateMapComment === 'function') {
                try { sdk.DataModel.MapComments.updateMapComment({ mapCommentId: objId.toString(), geometry: newGeoJson }); updated = true; } catch(e) {}
            }
            if (!updated) {
                safeUpdateFeatureGeometry(nativeObj, newGeoJson, newOlGeom);
            }
            setStatus(t('fitted'));
        } else if (type === 'permanentHazard') {
            let updated = false;
            if (sdk.DataModel && sdk.DataModel.PermanentHazards && typeof sdk.DataModel.PermanentHazards.updateSchoolZone === 'function') {
                try {
                    sdk.DataModel.PermanentHazards.updateSchoolZone({ schoolZoneId: objId, geometry: newGeoJson });
                    updated = true;
                } catch (e) {}
            }
            if (!updated) {
                safeUpdateFeatureGeometry(nativeObj, newGeoJson, newOlGeom);
            }
            setStatus(t('fitted'));
        }
    }

    function createRoundaboutPOI() {
        const W = unsafeWindow.W;
        let raId = raPoiDiv.dataset.raid;
        if (!raId) return;

        const ra = W.model.junctions.getObjectById(raId);
        let raLines = [];
        if (ra && ra.attributes && ra.attributes.segIDs) {
            ra.attributes.segIDs.forEach(id => {
                let s = sdk.DataModel.Segments.getById({ segmentId: id });
                if (s && s.geometry) raLines.push(s.geometry.coordinates);
            });
        }

        let linesFeature = turf.multiLineString(raLines);
        let centerPoly;

        try {
            let polys = turf.polygonize(linesFeature);
            if (polys.features && polys.features.length > 0) {
                let maxArea = -1;
                polys.features.forEach(p => {
                    let a = turf.area(p);
                    if (a > maxArea) { maxArea = a; centerPoly = p; }
                });
            }
        } catch(e) {}

        if (!centerPoly) {
            let points = turf.featureCollection(raLines.flat().map(c => turf.point(c)));
            let hull = turf.convex(points);
            try {
                let temp = turf.buffer(hull, -15, { units: 'meters', steps: 16 });
                if (temp && temp.geometry && temp.geometry.coordinates && temp.geometry.coordinates.length > 0) {
                    centerPoly = temp;
                } else {
                    centerPoly = hull;
                }
            } catch(e) {
                centerPoly = hull;
            }
        }

        let isOuter = chkOuterEdge.checked;
        let val = parseFloat(sliderOffset.value);
        let offsetDist = isOuter ? val : -0.5;

        let buffered;
        if (isOuter && val > 0) {
            try {
                let expanded = turf.buffer(linesFeature, val + 30, { units: 'meters', steps: 16 });
                buffered = turf.buffer(expanded, -30, { units: 'meters', steps: 16 });
            } catch(e) {
                buffered = turf.buffer(linesFeature, val, { units: 'meters', steps: 16 });
            }
        } else {
            try {
                buffered = turf.buffer(centerPoly, offsetDist, { units: 'meters', steps: 16 });
            } catch(e) {
                buffered = centerPoly;
            }
        }

        let newGeoJson = formatAndCleanGeometry(buffered, true);
        const newOlGeom = W.userscripts.toOLGeometry(newGeoJson);

        let venueObj = null;

        if (sdk.DataModel && sdk.DataModel.Venues && typeof sdk.DataModel.Venues.addVenue === 'function') {
            let newVenueId = sdk.DataModel.Venues.addVenue({
                category: 'JUNCTION_INTERCHANGE',
                geometry: newGeoJson
            });
            venueObj = W.model.venues.getObjectById(newVenueId);
        } else {
            const AddLandmark = unsafeWindow.require("Waze/Action/AddLandmark");
            const Landmark = unsafeWindow.require("Waze/Feature/Vector/Landmark");

            venueObj = new Landmark();
            venueObj.geometry = newOlGeom;
            venueObj.attributes.geoJSONGeometry = newGeoJson;
            venueObj.attributes.categories = ["JUNCTION_INTERCHANGE"];
            venueObj.attributes.name = "";

            W.model.actionManager.add(new AddLandmark(venueObj));
        }

        setStatus(t('poiCreated'));

        if (venueObj && W.selectionManager) {
            W.selectionManager.setSelectedModels([venueObj]);
        }
    }

    // --- Helper Functions for Copy/Paste ---

    function extractTurnDataSafely(turnObj) {
        if (!turnObj) return null;
        let tData = typeof turnObj.getTurnData === 'function' ? turnObj.getTurnData() : (turnObj.turnData || (turnObj.attributes && turnObj.attributes.turnData) || turnObj.attributes);
        if (!tData) return null;
        let fv = typeof turnObj.getFromVertex === 'function' ? turnObj.getFromVertex() : (turnObj.fromVertex || (turnObj.attributes && turnObj.attributes.fromVertex));
        let tv = typeof turnObj.getToVertex === 'function' ? turnObj.getToVertex() : (turnObj.toVertex || (turnObj.attributes && turnObj.attributes.toVertex));
        let fSeg = fv ? (typeof fv.getSegmentID === 'function' ? fv.getSegmentID() : fv.segmentID) : null;
        let fDir = fv ? (typeof fv.getDirection === 'function' ? fv.getDirection() : fv.direction) : null;
        let tSeg = tv ? (typeof tv.getSegmentID === 'function' ? tv.getSegmentID() : tv.segmentID) : null;
        let tDir = tv ? (typeof tv.getDirection === 'function' ? tv.getDirection() : tv.direction) : null;
        if (!fSeg || !tSeg) return null;
        return { turnObj, turnData: tData, fromSeg: fSeg, fromDir: fDir, toSeg: tSeg, toDir: tDir };
    }

    function getExistingVertex(turnGraph, segId, dir) {
        if (turnGraph && typeof turnGraph.getVertex === 'function') {
            let v = turnGraph.getVertex(segId, dir);
            if (v) return v;
        }
        if (turnGraph && turnGraph.turns instanceof Map) {
            for (let v of turnGraph.turns.keys()) {
                let vSeg = typeof v.getSegmentID === 'function' ? v.getSegmentID() : v.segmentID;
                let vDir = typeof v.getDirection === 'function' ? v.getDirection() : v.direction;
                if (vSeg === segId && vDir === dir) return v;
            }
        }
        return null;
    }

    function findTurnInGraph(turnGraph, fromSeg, fromDir, toSeg, toDir) {
        if (typeof turnGraph.getTurn === 'function') {
            let realFrom = getExistingVertex(turnGraph, fromSeg, fromDir);
            let realTo = getExistingVertex(turnGraph, toSeg, toDir);
            if (realFrom && realTo) {
                try {
                    let t = turnGraph.getTurn(realFrom, realTo);
                    if (t) return t;
                } catch(e) {}
            }
        }

        if (turnGraph && turnGraph.turns instanceof Map) {
            for (let [fV, toMap] of turnGraph.turns.entries()) {
                let fvSeg = typeof fV.getSegmentID === 'function' ? fV.getSegmentID() : fV.segmentID;
                let fvDir = typeof fV.getDirection === 'function' ? fV.getDirection() : fV.direction;

                if (fvSeg === fromSeg && fvDir === fromDir && toMap instanceof Map) {
                    for (let [tV, turnObj] of toMap.entries()) {
                        let tvSeg = typeof tV.getSegmentID === 'function' ? tV.getSegmentID() : tV.segmentID;
                        let tvDir = typeof tV.getDirection === 'function' ? tV.getDirection() : tV.direction;

                        if (tvSeg === toSeg && tvDir === toDir) {
                            return turnObj;
                        }
                    }
                }
            }
        }
        return null;
    }

    function getUpdateObjectAction() {
        if (unsafeWindow.W && unsafeWindow.W.Action && unsafeWindow.W.Action.UpdateObject) return unsafeWindow.W.Action.UpdateObject;
        try { return unsafeWindow.require("Waze/Action/UpdateObject"); } catch(e) {}
        try { return unsafeWindow.require("Waze/Model/Graph/Actions/UpdateObject"); } catch(e) {}
        return null;
    }

    function getSetTurnAction() {
        if (unsafeWindow.W && unsafeWindow.W.Action && unsafeWindow.W.Action.SetTurn) return unsafeWindow.W.Action.SetTurn;
        try { return unsafeWindow.require("Waze/Model/Graph/Actions/SetTurn"); } catch(e) {}
        try { return unsafeWindow.require("Waze/Action/SetTurn"); } catch(e) {}
        return null;
    }

    function copyJBProps() {
        try {
            const selection = sdk.Editing.getSelection();
            if (!selection || selection.ids.length === 0) return;

            const W = unsafeWindow.W;
            const nativeJB = W.model.bigJunctions.getObjectById(selection.ids[0]);
            if (!nativeJB || !nativeJB.attributes) return;

            const jbId = nativeJB.attributes.id;
            const jbSegIds = nativeJB.attributes.segIDs || [];
            let turns = [];
            let rawTurns = new Set();

            if (W.model.turns && W.model.turns.objects) Object.values(W.model.turns.objects).forEach(t => rawTurns.add(t));
            if (W.model.paths && W.model.paths.objects) Object.values(W.model.paths.objects).forEach(t => rawTurns.add(t));
            if (W.model.farTurns && W.model.farTurns.objects) Object.values(W.model.farTurns.objects).forEach(t => rawTurns.add(t));

            const tg = W.model.getTurnGraph();
            if (tg) {
                if (typeof tg.getAllTurns === 'function') {
                    let arr = tg.getAllTurns();
                    if (Array.isArray(arr)) arr.forEach(t => rawTurns.add(t));
                }
                if (tg.turns instanceof Map) {
                    for (let toMap of tg.turns.values()) {
                        if (toMap instanceof Map) {
                            for (let t of toMap.values()) rawTurns.add(t);
                        }
                    }
                }
            }

            if (typeof nativeJB.getTurns === 'function') {
                let arr = nativeJB.getTurns();
                if (Array.isArray(arr)) arr.forEach(t => rawTurns.add(t));
            }
            if (nativeJB.attributes && nativeJB.attributes.paths) nativeJB.attributes.paths.forEach(t => rawTurns.add(t));
            if (nativeJB.attributes && nativeJB.attributes.turns) nativeJB.attributes.turns.forEach(t => rawTurns.add(t));

            rawTurns.forEach(turnObj => {
                let ext = extractTurnDataSafely(turnObj);
                if (!ext) return;

                let isMatch = false;

                let xroads = ext.turnData.getCrossroads ? ext.turnData.getCrossroads() : ext.turnData.crossroads;
                if (xroads && typeof xroads.includes === 'function' && xroads.includes(jbId)) isMatch = true;

                let bigJId = ext.turnData.getBigJunctionID ? ext.turnData.getBigJunctionID() : (ext.turnData.bigJunctionID || ext.turnData.junctionID);
                if (bigJId === jbId) isMatch = true;

                let path = ext.turnData.getPath ? ext.turnData.getPath() : (ext.turnData.path || ext.turnData.segmentIDs || ext.turnData.pathSegIDs || []);
                if (path && Array.isArray(path)) {
                    let pathIds = path.map(p => p.segmentID || p.id || p);
                    if (pathIds.some(pId => jbSegIds.includes(pId))) isMatch = true;
                }

                if (isMatch) {
                    turns.push({
                        fromSeg: ext.fromSeg,
                        fromDir: ext.fromDir,
                        toSeg: ext.toSeg,
                        toDir: ext.toDir,
                        opcode: ext.turnData.instructionOpcode !== undefined ? ext.turnData.instructionOpcode : (typeof ext.turnData.getInstructionOpcode === 'function' ? ext.turnData.getInstructionOpcode() : undefined),
                        lanes: ext.turnData.lanes !== undefined ? ext.turnData.lanes : (typeof ext.turnData.getLanes === 'function' ? ext.turnData.getLanes() : undefined),
                        restrictions: ext.turnData.restrictions !== undefined ? ext.turnData.restrictions : (typeof ext.turnData.getRestrictions === 'function' ? ext.turnData.getRestrictions() : undefined),
                        state: ext.turnData.state !== undefined ? ext.turnData.state : (typeof ext.turnData.getState === 'function' ? ext.turnData.getState() : undefined),
                        guidance: ext.turnData.turnGuidance !== undefined ? ext.turnData.turnGuidance : (typeof ext.turnData.getTurnGuidance === 'function' ? ext.turnData.getTurnGuidance() : undefined)
                    });
                }
            });

            if (turns.length === 0 && tg && typeof tg.getTurn === 'function') {
                let jbNodeIds = new Set();
                jbSegIds.forEach(sid => {
                    let s = W.model.segments.getObjectById(sid);
                    if(s && s.attributes) { jbNodeIds.add(s.attributes.fromNodeID); jbNodeIds.add(s.attributes.toNodeID); }
                });

                let ingressSegments = [];
                let egressSegments = [];

                Object.values(W.model.segments.objects).forEach(seg => {
                    if (seg && seg.attributes && !jbSegIds.includes(seg.attributes.id)) {
                        if (jbNodeIds.has(seg.attributes.toNodeID)) ingressSegments.push({ id: seg.attributes.id, dir: "fwd" });
                        if (jbNodeIds.has(seg.attributes.fromNodeID)) ingressSegments.push({ id: seg.attributes.id, dir: "rev" });
                        if (jbNodeIds.has(seg.attributes.fromNodeID)) egressSegments.push({ id: seg.attributes.id, dir: "fwd" });
                        if (jbNodeIds.has(seg.attributes.toNodeID)) egressSegments.push({ id: seg.attributes.id, dir: "rev" });
                    }
                });

                const getRealV = (sid, d) => {
                    if (typeof tg.getVertex === 'function') return tg.getVertex(sid, d);
                    let seg = W.model.segments.getObjectById(sid);
                    if (seg && typeof seg.getVertex === 'function') return seg.getVertex(d);
                    return { segmentID: sid, direction: d, getSegmentID: () => sid, getDirection: () => d };
                };

                ingressSegments.forEach(inS => {
                    egressSegments.forEach(outS => {
                        if (inS.id === outS.id) return;
                        try {
                            let turn = tg.getTurn(getRealV(inS.id, inS.dir), getRealV(outS.id, outS.dir));
                            if (turn) {
                                let ext = extractTurnDataSafely(turn);
                                if (ext) {
                                    let isMatch = false;
                                    let x = ext.turnData.getCrossroads ? ext.turnData.getCrossroads() : ext.turnData.crossroads;
                                    if (x && typeof x.includes === 'function' && x.includes(jbId)) isMatch = true;

                                    let path = ext.turnData.getPath ? ext.turnData.getPath() : (ext.turnData.path || ext.turnData.segmentIDs || []);
                                    if (path && Array.isArray(path)) {
                                        let pathIds = path.map(p => p.segmentID || p.id || p);
                                        if (pathIds.some(pId => jbSegIds.includes(pId))) isMatch = true;
                                    }

                                    if (isMatch) {
                                        turns.push({
                                            fromSeg: ext.fromSeg,
                                            fromDir: ext.fromDir,
                                            toSeg: ext.toSeg,
                                            toDir: ext.toDir,
                                            opcode: ext.turnData.instructionOpcode !== undefined ? ext.turnData.instructionOpcode : (typeof ext.turnData.getInstructionOpcode === 'function' ? ext.turnData.getInstructionOpcode() : undefined),
                                            lanes: ext.turnData.lanes !== undefined ? ext.turnData.lanes : (typeof ext.turnData.getLanes === 'function' ? ext.turnData.getLanes() : undefined),
                                            restrictions: ext.turnData.restrictions !== undefined ? ext.turnData.restrictions : (typeof ext.turnData.getRestrictions === 'function' ? ext.turnData.getRestrictions() : undefined),
                                            state: ext.turnData.state !== undefined ? ext.turnData.state : (typeof ext.turnData.getState === 'function' ? ext.turnData.getState() : undefined),
                                            guidance: ext.turnData.turnGuidance !== undefined ? ext.turnData.turnGuidance : (typeof ext.turnData.getTurnGuidance === 'function' ? ext.turnData.getTurnGuidance() : undefined)
                                        });
                                    }
                                }
                            }
                        } catch(e) {}
                    });
                });
            }

            let uniqueTurns = [];
            let turnKeys = new Set();
            turns.forEach(t => {
                let key = `${t.fromSeg}_${t.fromDir}_${t.toSeg}_${t.toDir}`;
                if (!turnKeys.has(key)) {
                    turnKeys.add(key);
                    uniqueTurns.push(t);
                }
            });

            if (uniqueTurns.length === 0) {
                let tgSize = tg && tg.turns ? tg.turns.size : 0;
                setStatus(t('jbNoRoutes', 0, rawTurns.size + tgSize));
                return;
            }

            jbBackup = {
                name: nativeJB.attributes.name,
                turns: uniqueTurns
            };

            setStatus(t('copied', uniqueTurns.length));
            if (btnPasteJB) btnPasteJB.disabled = false;

        } catch (e) {
            console.error("WME Organic Blob copyJBProps Error:", e);
            setStatus(t('errCopy') + '<br><span style="font-size:10px; color:#777;">' + e.message + '</span>');
        }
    }

    function pasteJBProps() {
        try {
            if (!jbBackup) return;
            const selection = sdk.Editing.getSelection();
            if (!selection || selection.ids.length === 0) return;

            const W = unsafeWindow.W;
            const nativeJB = W.model.bigJunctions.getObjectById(selection.ids[0]);
            if (!nativeJB || !nativeJB.attributes) return;

            const UpdateObjectAction = getUpdateObjectAction();
            if (UpdateObjectAction && jbBackup.name && jbBackup.name !== nativeJB.attributes.name) {
                W.model.actionManager.add(new UpdateObjectAction(nativeJB, { name: jbBackup.name }));
            }

            const SetTurnAction = getSetTurnAction();
            const tg = W.model.getTurnGraph();
            let restoredCount = 0;

            let rawTurns = new Set();
            if (W.model.turns && W.model.turns.objects) Object.values(W.model.turns.objects).forEach(t => rawTurns.add(t));
            if (W.model.paths && W.model.paths.objects) Object.values(W.model.paths.objects).forEach(t => rawTurns.add(t));
            if (W.model.farTurns && W.model.farTurns.objects) Object.values(W.model.farTurns.objects).forEach(t => rawTurns.add(t));

            if (tg) {
                if (typeof tg.getAllTurns === 'function') {
                    let arr = tg.getAllTurns();
                    if (Array.isArray(arr)) arr.forEach(t => rawTurns.add(t));
                }
                if (tg.turns instanceof Map) {
                    for (let toMap of tg.turns.values()) {
                        if (toMap instanceof Map) {
                            for (let t of toMap.values()) rawTurns.add(t);
                        }
                    }
                }
            }

            jbBackup.turns.forEach(savedTurn => {
                let newTurn = null;

                if (tg && typeof tg.getTurn === 'function') {
                    const getRealV = (sid, d) => {
                        if (typeof tg.getVertex === 'function') return tg.getVertex(sid, d);
                        let seg = W.model.segments.getObjectById(sid);
                        if (seg && typeof seg.getVertex === 'function') return seg.getVertex(d);
                        return { segmentID: sid, direction: d, getSegmentID: () => sid, getDirection: () => d };
                    };
                    try {
                        let temp = tg.getTurn(getRealV(savedTurn.fromSeg, savedTurn.fromDir), getRealV(savedTurn.toSeg, savedTurn.toDir));
                        if (temp) newTurn = temp;
                    } catch(e) {}
                }

                if (!newTurn) {
                    for (let turnObj of rawTurns) {
                        let ext = extractTurnDataSafely(turnObj);
                        if (ext && ext.fromSeg === savedTurn.fromSeg && ext.fromDir === savedTurn.fromDir && ext.toSeg === savedTurn.toSeg && ext.toDir === savedTurn.toDir) {
                            newTurn = turnObj;
                            break;
                        }
                    }
                }

                if (newTurn) {
                    let turnData = typeof newTurn.getTurnData === 'function' ? newTurn.getTurnData() : newTurn.turnData;

                    if (savedTurn.opcode !== undefined && savedTurn.opcode !== null) {
                        turnData = typeof turnData.withInstructionOpcode === 'function' ? turnData.withInstructionOpcode(savedTurn.opcode) : { ...turnData, instructionOpcode: savedTurn.opcode };
                    }
                    if (savedTurn.lanes !== undefined && savedTurn.lanes !== null) {
                        turnData = typeof turnData.withLanes === 'function' ? turnData.withLanes(savedTurn.lanes) : { ...turnData, lanes: savedTurn.lanes };
                    }
                    if (savedTurn.restrictions !== undefined && savedTurn.restrictions !== null) {
                        turnData = typeof turnData.withRestrictions === 'function' ? turnData.withRestrictions(savedTurn.restrictions) : { ...turnData, restrictions: savedTurn.restrictions };
                    }
                    if (savedTurn.state !== undefined && savedTurn.state !== null) {
                        turnData = typeof turnData.withState === 'function' ? turnData.withState(savedTurn.state) : { ...turnData, state: savedTurn.state };
                    }
                    if (savedTurn.guidance !== undefined && savedTurn.guidance !== null) {
                        turnData = typeof turnData.withTurnGuidance === 'function' ? turnData.withTurnGuidance(savedTurn.guidance) : { ...turnData, turnGuidance: savedTurn.guidance };
                    }

                    const turnToSave = typeof newTurn.withTurnData === 'function' ? newTurn.withTurnData(turnData) : { ...newTurn, turnData: turnData };

                    if (SetTurnAction) {
                        W.model.actionManager.add(new SetTurnAction(tg, turnToSave));
                        restoredCount++;
                    } else if (UpdateObjectAction) {
                        W.model.actionManager.add(new UpdateObjectAction(newTurn, { turnData: turnData }));
                        restoredCount++;
                    }
                }
            });

            setStatus(t('pasted', restoredCount, jbBackup.turns.length) + `<div style="margin-top:6px; color:#b06000; font-weight:600;">⚠️ ${t('jbPasteWarning')}</div>`);
            alert(t('jbPasteWarning'));
        } catch (e) {
            console.error("WME Organic Blob pasteJBProps Error:", e);
            setStatus(t('errPaste') + '<br><span style="font-size:10px; color:#777;">' + e.message + '</span>');
        }
    }

    init();
})();
